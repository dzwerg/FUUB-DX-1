#include "mpc_plugin.h"
#include "controls.hpp"
class Fuub final: public mpc::Plugin {
    fuub::Controls controls;
    fuub::Synth& engine=controls.synth;
public:
    static mpc::PluginInfo infoForHost(){
        mpc::PluginInfo info;
        info.name="FUUB DX-1";
        info.vendor="FUUB";
        info.uniqueId=MPC_FOURCC('F','b','D','1');
        info.version=30;
        info.isInstrument=true;
        info.numInputs=0;
        info.numOutputs=2;
        return info;
    }
    Fuub():Plugin(infoForHost()){
        addParam(mpc::floatParam("mix","Blend",0,100,50,"%",0));
        addParam(mpc::floatParam("gain","Volume",0,100,80,"%",0));
        addParam(mpc::choiceParam("mode","Mode",{"Single","Dual","Split"},1));
        addParam(mpc::intParam("split","Split",0,127,66));
        // Preserve the original four host IDs. New ones follow the shared table.
        for(int i=3;i<fuub::Controls::count;++i){
            const auto& p=controls.params[i];
            const std::string id="fuub"+std::to_string(i+1);
            if(p.steps==1) addParam(mpc::boolParam(id.c_str(),p.name.c_str(),p.initial!=0));
            else if(p.steps) addParam(mpc::intParam(id.c_str(),p.name.c_str(),int(p.min),int(p.max),int(p.initial)));
            else addParam(mpc::floatParam(id.c_str(),p.name.c_str(),float(p.min),float(p.max),float(p.initial),"",3));
        }
    }
    void prepare(double sr,int) override { engine.prepare(sr); }
    void reset() override { engine.panic(); }
    void process(mpc::ProcessContext& ctx) override {
        engine.blend=get(0)*.01;
        engine.mode=static_cast<fuub::Mode>(getInt(2));
        engine.split=getInt(3);
        for(int i=3;i<fuub::Controls::count;++i){
            const auto& p=controls.params[i];
            p.assign(std::clamp(double(get(i+1)),p.min,p.max));
        }
        float gain=get(1)*.01f;
        int next=0;
        for(int i=0;i<ctx.numFrames;++i){
            while(next<ctx.numMidiEvents&&ctx.midi[next].sampleOffset<=i){
                auto& event=ctx.midi[next++];
                int id=128*event.channel()+event.note();
                if(event.isNoteOn()) engine.on(id,event.note(),event.velocity()/127.);
                if(event.isNoteOff()) engine.off(id);
                if(event.isPitchBend()) engine.bend(event.pitchBend()/4096.);
                if(event.status()==0xa0) engine.pressure(id,event.data[2]/127.);
                if(event.isController()&&event.controller()==64) engine.sustain(event.controllerValue()>=64);
                if(event.isAllNotesOff()) engine.panic();
            }
            float sample=engine.tick()*gain;
            for(int ch=0;ch<ctx.numOutputs;++ch) ctx.outputs[ch][i]=sample;
        }
    }
};
MPC_PLUGIN_ENTRY(Fuub)
