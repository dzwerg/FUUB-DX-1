#include "Block.hpp"
#include "mpc_plugin.h"
#include "controls.hpp"
#include "random.hpp"
#include <chrono>
#include <bitset>
class Fuub final: public mpc::Plugin {
    fuub::Controls controls;
    fuub::mpc_audio::Renderer<8> engine{controls.synth};
    // 0..138 keep their original meaning. Touch commands are appended,
    // non-automatable and consumed at the next block boundary.
    static constexpr int first=fuub::Controls::count+1;
    struct Action {fuub::Dice scope; int part,op;};
    static constexpr int undoId=first+24; // Preserve existing command IDs.
    std::array<Action,26> actions{}; // Undo slot is handled separately.
    struct Edit {
        std::array<float,fuub::Controls::count> normalized;
        std::bitset<fuub::Controls::count> fields;
    };
    std::array<Edit,64> history{};
    int cursor=0,depth=0;
    uint32_t seed=uint32_t(std::chrono::steady_clock::now().time_since_epoch().count());
    static int hostId(int i){return i?i+1:0;}
    void command(int id){
        if(id==undoId){
            if(!depth)return;
            --depth;
            cursor=(cursor+63)%64;
            const auto& edit=history[cursor];
            for(int i=0;i<fuub::Controls::count;i++)if(edit.fields[i]){
                setNormalised(hostId(i),edit.normalized[i]);
                notifyHostParameterChanged(hostId(i));
            }
        }else{
            const auto action=actions[id-first];
            auto& edit=history[cursor];
            edit.fields.reset();
            fuub::PlainPatch before;
            for(int i=0;i<fuub::Controls::count;i++){
                int k=hostId(i);
                edit.normalized[i]=getNormalised(k);
                before[i]=param(k).toPlain(edit.normalized[i]);
            }
            before[0]*=.01;
            auto next=before;
            fuub::roll(next,action.scope,action.part,action.op,seed);
            for(int i=0;i<fuub::Controls::count;i++)if(next[i]!=before[i]){
                edit.fields.set(i);
                set(hostId(i),float(i?next[i]:100*next[i]));
                notifyHostParameterChanged(hostId(i));
            }
            cursor=(cursor+1)%64;
            if(depth<64)++depth;
        }
    }
public:
    static mpc::PluginInfo infoForHost(){
        mpc::PluginInfo info;
        info.name="FUUB DX-1";
        info.vendor="FUUB";
        info.uniqueId=MPC_FOURCC('F','b','D','1');
        info.version=41;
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
        auto button=[this](const std::string& name){
            const auto id="action"+std::to_string(numParams()-first);
            auto param=mpc::boolParam(id.c_str(),name.c_str(),false);
            param.automatable=false;
            return addParam(param);
        };
        auto die=[&](const std::string& name,fuub::Dice scope,int part=0,int op=0){
            actions[button(name)-first]={scope,part,op};
        };
        die("Random A",fuub::dice_A);
        die("Random B",fuub::dice_B);
        die("Everything",fuub::dice_everything);
        die("Random FX",fuub::dice_fx);
        for(int p=0;p<2;++p){
            std::string prefix=p?"Roll B ":"Roll A ";
            die(prefix+"Algo",fuub::dice_algo,p);
            die(prefix+"Filter",fuub::dice_filter,p);
            die(prefix+"LFO",fuub::dice_lfo,p);
            die(prefix+"All OP",fuub::dice_all,p);
            for(int i=0;i<6;i++)die(prefix+"OP"+std::to_string(i+1),fuub::dice_op,p,i);
        }
        button("Undo");
        die("Random Chaos",fuub::dice_chaos);
    }
    void prepare(double sr,int) override { engine.prepare(sr); }
    void reset() override {
        engine.panic();
        cursor=depth=0;
        // A saved command must never fire on restore, including old chunks.
        for(int i=first;i<numParams();i++)if(getBool(i))set(i,0);
    }
    void process(mpc::ProcessContext& ctx) override {
        for(int i=first;i<numParams();i++)if(getBool(i)){
            set(i,0);
            notifyHostParameterChanged(i);
            command(i);
            requestDisplayUpdate();
            break;
        }
        controls.synth.blend=get(0)*.01;
        controls.synth.mode=static_cast<fuub::Mode>(getInt(2));
        controls.synth.split=getInt(3);
        for(int i=3;i<fuub::Controls::count;++i){
            const auto& p=controls.params[i];
            p.assign(std::clamp(double(get(i+1)),p.min,p.max));
        }
        float gain=get(1)*.01f;
        int next=0;
        for(int i=0;i<ctx.numFrames;){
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
            float samples[fuub::mpc_audio::block];
            int count=std::min(fuub::mpc_audio::block,int(ctx.numFrames)-i);
            if(next<ctx.numMidiEvents) count=std::min(count,int(ctx.midi[next].sampleOffset)-i);
            engine.process(samples,count);
            for(int ch=0;ch<ctx.numOutputs;++ch)
                for(int j=0;j<count;++j) ctx.outputs[ch][i+j]=samples[j]*gain;
            i+=count;
        }
    }
};
MPC_PLUGIN_ENTRY(Fuub)
