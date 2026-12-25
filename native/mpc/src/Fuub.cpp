#include "mpc_plugin.h"
#include "core.hpp"
class Fuub final: public mpc::Plugin {
    fuub::Synth engine;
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
    }
    void prepare(double sr,int) override { engine.prepare(sr); }
    void reset() override { engine.panic(); }
    void process(mpc::ProcessContext& ctx) override {
        engine.blend=get(0)*.01;
        float gain=get(1)*.01f;
        int next=0;
        for(int i=0;i<ctx.numFrames;++i){
            while(next<ctx.numMidiEvents&&ctx.midi[next].sampleOffset<=i){
                auto& event=ctx.midi[next++];
                int id=128*event.channel()+event.note();
                if(event.isNoteOn()) engine.on(id,event.note(),event.velocity()/127.);
                if(event.isNoteOff()) engine.off(id);
                if(event.isAllNotesOff()) engine.panic();
            }
            float sample=engine.tick()*gain;
            for(int ch=0;ch<ctx.numOutputs;++ch) ctx.outputs[ch][i]=sample;
        }
    }
};
MPC_PLUGIN_ENTRY(Fuub)
