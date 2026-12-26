#pragma once
#include "public.sdk/source/vst/vstsinglecomponenteffect.h"
#include "public.sdk/source/main/pluginfactory.h"
#include "pluginterfaces/vst/ivstevents.h"
#include "pluginterfaces/vst/ivstparameterchanges.h"
#include "base/source/fstreamer.h"
#include "controls.hpp"
#include "pluginterfaces/base/ustring.h"
#include "pluginterfaces/vst/ivstmidicontrollers.h"
#include <atomic>
#include "pluginterfaces/vst/ivstmidilearn.h"
#ifdef FUUB_GUI
#include "ui/view.hpp"
#endif
using namespace Steinberg;
using namespace Steinberg::Vst;

class Plugin final : public SingleComponentEffect, public IMidiMapping, public IMidiLearn {
    fuub::Controls controls;
    fuub::Synth& synth=controls.synth;
    static constexpr int count=fuub::Controls::count;
    // Transient MIDI parameters are deliberately excluded from preset recall.
    static constexpr int lanesCount=count+3;
    // Host MIDI learning and state exchange run on the controller thread.
    std::array<int32,16*128> mapping{};
    int armed=0;
    static bool assignable(int cc){return cc>=2&&cc<120&&cc!=32&&cc!=64;}
    void changedMapping(){
        if(auto handler=getComponentHandler())handler->restartComponent(kMidiCCAssignmentChanged);
    }
    std::atomic<double> saved[count]{};
    std::atomic<bool> restore{false};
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
    REFCOUNT_METHODS(SingleComponentEffect)
    tresult PLUGIN_API queryInterface(const TUID uid,void** object) override {
        QUERY_INTERFACE(uid,object,IMidiMapping::iid,IMidiMapping)
        QUERY_INTERFACE(uid,object,IMidiLearn::iid,IMidiLearn)
        return SingleComponentEffect::queryInterface(uid,object);
    }
    tresult PLUGIN_API getParamValueByString(ParamID id,Vst::TChar* text,ParamValue& value) override {
        if(!text)return kResultFalse;
        auto param=getParameterObject(id);
        if(param&&param->getInfo().stepCount==1&&text[0]=='O'){
            if(text[1]=='n'&&!text[2]){value=1;return kResultOk;}
            if(text[1]=='f'&&text[2]=='f'&&!text[3]){value=0;return kResultOk;}
        }
        return SingleComponentEffect::getParamValueByString(id,text,value);
    }
    void arm(int id){armed=id>0&&id<=count?id:0;}
    void unmap(int id){
        arm(0);
        for(auto& param:mapping)if(param==id)param=0;
        changedMapping();setDirty(true);
    }
    tresult PLUGIN_API onLiveMIDIControllerInput(int32 bus,int16 channel,CtrlNumber cc) override {
        if(!armed||bus!=0||channel<0||channel>=16||!assignable(cc))return kResultFalse;
        mapping[channel*128+cc]=armed;
        armed=0;
        changedMapping();setDirty(true);
        return kResultTrue;
    }
    tresult PLUGIN_API getMidiControllerAssignment(int32 bus,int16 channel,CtrlNumber key,ParamID& id) override {
        if(bus!=0||channel<0||channel>=16) return kResultFalse;
        switch(key){
            case kCtrlModWheel: id=1; break;
            case kPitchBend: id=count+1; break;
            case kCtrlSustainOnOff: id=count+2; break;
            case kCtrlAllNotesOff:
            case kCtrlAllSoundsOff: id=count+3; break;
            default:
                if(!assignable(key)||!mapping[channel*128+key])return kResultFalse;
                id=mapping[channel*128+key];break;
        }
        return kResultOk;
    }
    Plugin(){
        for(int i=0;i<count;++i){
            const auto& p=controls.params[i];
            saved[i].store(p.normalized(p.initial));
        }
    }
#ifdef FUUB_GUI
    std::atomic<int> uiPitch{-1};
    std::atomic<bool> uiPanic{false};
    int playing=-1;
    IPlugView* PLUGIN_API createView(FIDString type) override {
        if(!type||std::strcmp(type,ViewType::kEditor)) return nullptr;
        return new fuub::ui::View(this,{controls.params,
            [this](int i){return saved[i].load();},
            [this](int i,double n){
                saved[i].store(n);
                setParamNormalized(i+1,n);
                performEdit(i+1,n);
                restore.store(true);
            },
            [this](int i,bool begin){if(begin)beginEdit(i+1);else endEdit(i+1);},
            [this](int key,bool down){uiPitch.store(down?key:-1);},
            [this]{uiPitch.store(-1);uiPanic.store(true);},{},
            [this](int id){arm(id);},[this](int id){unmap(id);},
            [this](int id){
                if(armed)return -2;
                for(int i=0;i<16*128;i++)if(mapping[i]==id)return i%128;
                return -1;
            }});
    }
#endif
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
        for(int i=3;i<count;++i){
            const auto& p=controls.params[i];
            UString128 name(p.name.c_str());
            auto parameter=new RangeParameter(name,i+1,nullptr,p.min,p.max,p.initial,p.steps);
            parameter->setPrecision(p.steps?0:4);
            parameters.addParameter(parameter);
        }
        parameters.addParameter(STR16("Pitch bend"),nullptr,0,.5,0,count+1);
        parameters.addParameter(STR16("Sustain pedal"),nullptr,1,0,0,count+2);
        parameters.addParameter(STR16("All notes off"),nullptr,0,0,0,count+3);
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
        int32 links=0;
        for(auto id:mapping)if(id)links++;
        if(!s.writeInt32(links?4:3)) return kResultFalse;
        for(auto& parameter:saved) if(!s.writeDouble(parameter.load())) return kResultFalse;
        if(links){
            if(!s.writeInt32(links))return kResultFalse;
            for(int32 i=0;i<16*128;i++)if(mapping[i])
                if(!s.writeInt32(i)||!s.writeInt32(mapping[i]))return kResultFalse;
        }
        return kResultOk;
    }
    tresult PLUGIN_API setState(IBStream* stream) override {
        if(!stream) return kInvalidArgument;
        IBStreamer s(stream,kLittleEndian);
        int32 version;
        if(!s.readInt32(version)||(version<1||version>4)) return kResultFalse;
        double values[count];
        for(int i=0;i<count;++i){
            const auto& p=controls.params[i];
            values[i]=p.normalized(p.initial);
        }
        const int length=version==1?1:version==2?3:count;
        for(int i=0;i<length;++i){
            if(!s.readDouble(values[i])||!std::isfinite(values[i])||
               values[i]<0||values[i]>1) return kResultFalse;
        }
        decltype(mapping) next{};
        if(version==4){
            int32 links;
            if(!s.readInt32(links)||links<1||links>16*128)return kResultFalse;
            for(int32 i=0;i<links;i++){
                int32 index,id;
                if(!s.readInt32(index)||index<0||index>=16*128||!assignable(index%128)||
                   next[index]||!s.readInt32(id)||id<1||id>count)return kResultFalse;
                next[index]=id;
            }
        }
        arm(0);
        if(next!=mapping){mapping=next;changedMapping();}
        for(int i=0;i<count;++i){
            saved[i].store(values[i]);
            setParamNormalized(i+1,values[i]);
        }
        restore.store(true);
        return kResultOk;
    }
    tresult PLUGIN_API process(ProcessData& d) override {
        Automation lanes[lanesCount];
        int active[lanesCount],numActive=0;
        if(restore.exchange(false))
            for(int i=0;i<count;++i) controls.apply(i,saved[i].load());
#ifdef FUUB_GUI
        if(uiPanic.exchange(false)){synth.panic();playing=-1;}
        int next=uiPitch.load();
        if(next!=playing){
            if(playing>=0)synth.off(-4096);
            if(next>=0)synth.on(-4096,next,1);
            playing=next;
        }
#endif
        if(auto changes=d.inputParameterChanges)
            for(int i=0;i<changes->getParameterCount();++i){
                auto item=changes->getParameterData(i);
                if(!item||item->getParameterId()<1||item->getParameterId()>lanesCount) continue;
                const int index=int(item->getParameterId())-1;
                auto& lane=lanes[index];
                if(lane.queue || item->getPointCount()<=0) continue;

                lane.queue=item;
                lane.advance();
                if(lane.queue) active[numActive++]=index;
            }
        int event=0;
        for(int frame=0;frame<std::max(1,d.numSamples);++frame){
            for(int k=0;k<numActive;++k){
                const int i=active[k];
                auto& lane=lanes[i];
                while(lane.queue&&lane.offset<=frame){
                    if(std::isfinite(lane.value)){
                        const double value=std::clamp(lane.value,0.,1.);
                        if(i<count){
                            controls.apply(i,value);
                            saved[i].store(value);
                        }else if(i==count) synth.bend(4*value-2);
                        else if(i==count+1) synth.sustain(value>=.5);
                        else synth.panic(); // CC120 and CC123 often carry zero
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
