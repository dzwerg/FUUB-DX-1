#include "processor.hpp"
#include "public.sdk/source/common/memorystream.h"
#include "public.sdk/source/vst/hosting/eventlist.h"
#include "public.sdk/source/vst/hosting/parameterchanges.h"
#include <iostream>

int main(){
    Plugin plugin;
    if(plugin.initialize(nullptr)!=kResultOk) return 1;
    if(plugin.getParameterCount()!=141) return 9;
    ParamID wheel{},pedal{},bend{},panic{};
    if(plugin.getMidiControllerAssignment(0,0,kCtrlModWheel,wheel)!=kResultOk||wheel!=1||
       plugin.getMidiControllerAssignment(0,15,kPitchBend,bend)!=kResultOk||
       plugin.getMidiControllerAssignment(0,0,kCtrlSustainOnOff,pedal)!=kResultOk||
       plugin.getMidiControllerAssignment(0,0,kCtrlAllNotesOff,panic)!=kResultOk||
       plugin.getMidiControllerAssignment(1,0,kPitchBend,bend)==kResultOk) return 13;
    for(double rate:{44100.,48000.,96000.}){
        ProcessSetup setup{kOffline,kSample32,512,rate};
        if(plugin.setupProcessing(setup)!=kResultOk||plugin.setActive(true)!=kResultOk) return 2;
        EventList events;
        Event on{};
        on.type=Event::kNoteOnEvent;
        on.noteOn.pitch=60;
        on.noteOn.velocity=1;
        on.noteOn.noteId=42;
        on.sampleOffset=37;
        events.addEvent(on);
        Event off{};
        off.type=Event::kNoteOffEvent;
        off.noteOff.noteId=42;
        off.noteOff.pitch=60;
        off.sampleOffset=101;
        events.addEvent(off);
        ParameterChanges automation(9);
        int32 index=0;
        auto q=automation.addParameterData(1,index);
        q->addPoint(0,.5,index);
        q->addPoint(211,.85,index);
        automation.addParameterData(2,index)->addPoint(0,.5,index);
        automation.addParameterData(3,index)->addPoint(0,66./127,index);
        automation.addParameterData(2,index)->addPoint(300,1.,index);
        automation.addParameterData(3,index)->addPoint(300,60./127,index);
        automation.addParameterData(7,index)->addPoint(0,4./31,index);
        automation.addParameterData(7,index)->addPoint(45,1.,index);
        automation.addParameterData(4,index)->addPoint(0,0.,index);
        automation.addParameterData(4,index)->addPoint(400,.7,index);
        automation.addParameterData(bend,index)->addPoint(63,.75,index);
        automation.addParameterData(pedal,index)->addPoint(80,1.,index);
        automation.addParameterData(pedal,index)->addPoint(310,0.,index);
        automation.addParameterData(panic,index)->addPoint(467,0.,index);
        float left[512]{},right[512]{};
        float* channels[]={left,right};
        AudioBusBuffers bus{};
        bus.numChannels=2;
        bus.channelBuffers32=channels;
        ProcessData d{};
        d.processMode=kOffline;
        d.numSamples=512;
        d.numOutputs=1;
        d.outputs=&bus;
        d.inputEvents=&events;
        d.inputParameterChanges=&automation;
        if(plugin.process(d)!=kResultOk) return 3;
        fuub::Synth ref;
        ref.prepare(rate);
        for(int i=0;i<512;i++){
            if(i==37) ref.on(42,60,1);
            if(i==63) ref.bend(1);
            if(i==80) ref.sustain(true);
            if(i==101) ref.off(42);
            if(i==310) ref.sustain(false);
            if(i==467) ref.panic();
            if(i==211) ref.blend=.85;
            if(i==400) ref.fx.set(.7,0);
            if(left[i]!=ref.tick()||left[i]!=right[i]) return 4;
        }
        MemoryStream state;
        if(plugin.getState(&state)!=kResultOk) return 5;
        state.seek(0,IBStream::kIBSeekSet,nullptr);
        Plugin restored;
        restored.initialize(nullptr);
        if(restored.setState(&state)!=kResultOk||restored.getParamNormalized(1)!=.85) return 6;
        if(restored.getParamNormalized(2)!=1||restored.getParamNormalized(3)!=60./127) return 7;
        if(restored.getParamNormalized(7)!=1||restored.getParamNormalized(4)!=.7) return 10;
        MemoryStream versionTwo;
        IBStreamer v2(&versionTwo,kLittleEndian);
        v2.writeInt32(2);
        for(double value:{.15,1.,72./127}) v2.writeDouble(value);
        versionTwo.seek(0,IBStream::kIBSeekSet,nullptr);
        if(restored.setState(&versionTwo)!=kResultOk||restored.getParamNormalized(3)!=72./127||
           restored.getParamNormalized(4)!=0||restored.getParamNormalized(7)!=4./31) return 11;
        MemoryStream truncated;
        IBStreamer shortWriter(&truncated,kLittleEndian);
        shortWriter.writeInt32(3);
        shortWriter.writeDouble(.9);
        truncated.seek(0,IBStream::kIBSeekSet,nullptr);
        if(restored.setState(&truncated)==kResultOk||restored.getParamNormalized(1)!=.15) return 12;
        MemoryStream legacy;
        IBStreamer writer(&legacy,kLittleEndian);
        writer.writeInt32(1);
        writer.writeDouble(.25);
        legacy.seek(0,IBStream::kIBSeekSet,nullptr);
        if(restored.setState(&legacy)!=kResultOk||restored.getParamNormalized(1)!=.25||
           restored.getParamNormalized(2)!=.5) return 8;
        restored.terminate();
        plugin.setActive(false);
        std::cout<<"PASS offline host events, automation and recall "<<rate<<'\n';
    }
    plugin.terminate();
}
