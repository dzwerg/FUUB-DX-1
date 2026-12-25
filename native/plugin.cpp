#include "public.sdk/source/vst/vstsinglecomponenteffect.h"
#include "public.sdk/source/main/pluginfactory.h"
#include "pluginterfaces/vst/ivstevents.h"
#include "pluginterfaces/vst/ivstparameterchanges.h"
#include "base/source/fstreamer.h"
#include "core.hpp"
using namespace Steinberg;
using namespace Steinberg::Vst;

class Plugin final : public SingleComponentEffect {
    fuub::Synth synth;
public:
    static FUnknown* make(void*) { return static_cast<IComponent*>(new Plugin); }
    tresult PLUGIN_API initialize(FUnknown* host) override {
        auto result=SingleComponentEffect::initialize(host);
        if(result!=kResultOk) return result;
        addEventInput(STR16("Notes"));
        addAudioOutput(STR16("Main"),SpeakerArr::kStereo);
        parameters.addParameter(STR16("Blend"),nullptr,0,.5,ParameterInfo::kCanAutomate,1);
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
        return s.writeInt32(1)&&s.writeDouble(synth.blend)?kResultOk:kResultFalse;
    }
    tresult PLUGIN_API setState(IBStream* stream) override {
        if(!stream) return kInvalidArgument;
        IBStreamer s(stream,kLittleEndian);
        int32 version;
        double value;
        if(!s.readInt32(version)||version!=1||!s.readDouble(value)||
           !std::isfinite(value)||value<0||value>1) return kResultFalse;
        synth.blend=value;
        return setParamNormalized(1,value);
    }
    tresult PLUGIN_API process(ProcessData& d) override {
        IParamValueQueue* q=nullptr;
        if(auto changes=d.inputParameterChanges)
            for(int i=0;i<changes->getParameterCount();++i){
                auto item=changes->getParameterData(i);
                if(item && item->getParameterId()==1) q=item;
            }
        int point=0,event=0;
        for(int frame=0;frame<std::max(1,d.numSamples);++frame){
            while(q && point<q->getPointCount()){
                int32 offset;
                double value;
                if(q->getPoint(point,offset,value)!=kResultOk||offset>frame) break;
                if(std::isfinite(value)) synth.blend=std::clamp(value,0.,1.);
                ++point;
            }
            while(d.inputEvents && event<d.inputEvents->getEventCount()){
                Event e{};
                if(d.inputEvents->getEvent(event,e)!=kResultOk||e.sampleOffset>frame) break;
                auto id=[](auto& note){return note.noteId<0?-1-note.pitch-128*note.channel:note.noteId;};
                if(e.type==Event::kNoteOnEvent)
                    synth.on(id(e.noteOn),e.noteOn.pitch,e.noteOn.velocity);
                if(e.type==Event::kNoteOffEvent) synth.off(id(e.noteOff));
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
BEGIN_FACTORY_DEF("FUUB","https://github.com/dzwerg/FUUB-DX-1","")
DEF_CLASS2(INLINE_UID(0x756917C0,0xF57E4605,0x9CC9D1BF,0xB49E73DF),
    PClassInfo::kManyInstances,kVstAudioEffectClass,"FUUB DX-1",0,
    "Instrument|Synth","0.3.0",kVstVersionString,Plugin::make)
END_FACTORY
