#include "processor.hpp"
#include "public.sdk/source/common/memorystream.h"
#include "public.sdk/source/vst/hosting/eventlist.h"
#include "public.sdk/source/vst/hosting/parameterchanges.h"
#include <iostream>

int main(){
    Plugin plugin;
    if(plugin.initialize(nullptr)!=kResultOk) return 1;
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
        ParameterChanges automation(3);
        int32 index=0;
        auto q=automation.addParameterData(1,index);
        q->addPoint(0,.5,index);
        q->addPoint(211,.85,index);
        automation.addParameterData(2,index)->addPoint(0,.5,index);
        automation.addParameterData(3,index)->addPoint(0,66./127,index);
        automation.addParameterData(2,index)->addPoint(300,1.,index);
        automation.addParameterData(3,index)->addPoint(300,60./127,index);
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
            if(i==211) ref.blend=.85;
            if(left[i]!=ref.tick()||left[i]!=right[i]) return 4;
        }
        MemoryStream state;
        if(plugin.getState(&state)!=kResultOk) return 5;
        state.seek(0,IBStream::kIBSeekSet,nullptr);
        Plugin restored;
        restored.initialize(nullptr);
        if(restored.setState(&state)!=kResultOk||restored.getParamNormalized(1)!=.85) return 6;
        if(restored.getParamNormalized(2)!=1||restored.getParamNormalized(3)!=60./127) return 7;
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
