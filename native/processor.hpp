#pragma once
#include "public.sdk/source/vst/vstsinglecomponenteffect.h"
#include "public.sdk/source/main/pluginfactory.h"
#include "pluginterfaces/vst/ivstevents.h"
#include "pluginterfaces/vst/ivstparameterchanges.h"
#include "base/source/fstreamer.h"
#include "core.hpp"
#include <atomic>
using namespace Steinberg;
using namespace Steinberg::Vst;

class Plugin final : public SingleComponentEffect {
    fuub::Synth synth;
    static constexpr int count=3;
    std::atomic<double> saved[count]{{.5},{.5},{66./127}};
    void apply(int index,double value){
        switch(index){
            case 0: synth.blend=value; break;
            case 1: synth.mode=static_cast<fuub::Mode>(std::lround(2*value)); break;
            case 2: synth.split=int(std::lround(127*value)); break;
        }
    }
    struct Automation {
        IParamValueQueue* queue=nullptr;
        int32 point=0,offset=0;
        double value=0;
        void advance(){
            if(point>=queue->getPointCount()||queue->getPoint(point++,offset,value)!=kResultOk)
                queue=nullptr;
        }
    };
public:
    static FUnknown* make(void*) { return static_cast<IComponent*>(new Plugin); }
    tresult PLUGIN_API initialize(FUnknown* host) override {
        auto result=SingleComponentEffect::initialize(host);
        if(result!=kResultOk) return result;
        addEventInput(STR16("Notes"));
        addAudioOutput(STR16("Main"),SpeakerArr::kStereo);
        parameters.addParameter(STR16("Blend"),nullptr,0,.5,ParameterInfo::kCanAutomate,1);
        auto modes=new StringListParameter(STR16("Mode"),2);
        for(auto name:{STR16("Single"),STR16("Dual"),STR16("Split")}) modes->appendString(name);
        modes->setNormalized(.5);
        modes->getInfo().defaultNormalizedValue=.5;
        parameters.addParameter(modes);
        parameters.addParameter(new RangeParameter(STR16("Split"),3,STR16("MIDI"),0,127,66,127));
        return kResultOk;
    }
    tresult PLUGIN_API setActive(TBool active) override {
        if(active) synth.prepare(processSetup.sampleRate);
        else synth.panic();
        return kResultOk;
    }
    tresult PLUGIN_API setProcessing(TBool active) override {
        if(!active) synth.panic();
        return kResultOk;
    }
    tresult PLUGIN_API getState(IBStream* stream) override {
        if(!stream) return kInvalidArgument;
        IBStreamer s(stream,kLittleEndian);
        if(!s.writeInt32(2)) return kResultFalse;
        for(auto& parameter:saved) if(!s.writeDouble(parameter.load())) return kResultFalse;
        return kResultOk;
    }
    tresult PLUGIN_API setState(IBStream* stream) override {
        if(!stream) return kInvalidArgument;
        IBStreamer s(stream,kLittleEndian);
        int32 version;
        if(!s.readInt32(version)||(version!=1&&version!=2)) return kResultFalse;
        double values[count]={.5,.5,66./127};
        for(int i=0;i<(version==1?1:count);++i){
            if(!s.readDouble(values[i])||!std::isfinite(values[i])||
               values[i]<0||values[i]>1) return kResultFalse;
        }
        for(int i=0;i<count;++i){
            saved[i].store(values[i]);
            setParamNormalized(i+1,values[i]);
        }
        return kResultOk;
    }
    tresult PLUGIN_API process(ProcessData& d) override {
        Automation lanes[count];
        for(int i=0;i<count;++i) apply(i,saved[i].load());
        if(auto changes=d.inputParameterChanges)
            for(int i=0;i<changes->getParameterCount();++i){
                auto item=changes->getParameterData(i);
                if(!item||item->getParameterId()<1||item->getParameterId()>count) continue;
                auto& lane=lanes[item->getParameterId()-1];
                lane.queue=item;
                lane.advance();
            }
        int event=0;
        for(int frame=0;frame<std::max(1,d.numSamples);++frame){
            for(int i=0;i<count;++i){
                auto& lane=lanes[i];
                while(lane.queue&&lane.offset<=frame){
                    if(std::isfinite(lane.value)){
                        const double value=std::clamp(lane.value,0.,1.);
                        apply(i,value);
                        saved[i].store(value);
                    }
                    lane.advance();
                }
            }
            while(d.inputEvents && event<d.inputEvents->getEventCount()){
                Event e{};
                if(d.inputEvents->getEvent(event,e)!=kResultOk||e.sampleOffset>frame) break;
                auto id=[](auto& note){return note.noteId<0?-1-note.pitch-128*note.channel:note.noteId;};
                if(e.type==Event::kNoteOnEvent)
                    synth.on(id(e.noteOn),e.noteOn.pitch,e.noteOn.velocity);
                if(e.type==Event::kNoteOffEvent) synth.off(id(e.noteOff));
                if(e.type==Event::kPolyPressureEvent) synth.pressure(id(e.polyPressure),e.polyPressure.pressure);
                ++event;
            }
            if(frame>=d.numSamples) break;
            auto sample=synth.tick();
            if(d.numOutputs && d.outputs){
                auto& out=d.outputs[0];
                out.silenceFlags=0;
                for(int ch=0;ch<out.numChannels;++ch)
                    if(out.channelBuffers32 && out.channelBuffers32[ch]) out.channelBuffers32[ch][frame]=sample;
            }
        }
        return kResultOk;
    }
};
