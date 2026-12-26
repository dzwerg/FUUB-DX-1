#pragma once
#include "controls.hpp"
#include <atomic>
#include <array>
namespace fuub {
// One MIDI source per port. Keep OS callbacks independent of the GUI queue.
struct MidiInput {
    struct Message { unsigned char status,a,b; };
    std::array<Message,512> queue{};
    std::atomic<unsigned> head{0},tail{0};
    std::atomic<bool> overflow{false};
    std::atomic<int> armed{0};
    std::array<std::atomic<int>,16*128> mapping;
    std::array<std::atomic<int>,Controls::count> updates;
    MidiInput(){
        for(auto& id:mapping)id.store(0);
        for(auto& v:updates)v.store(-1);
    }
    void arm(int id){armed.store(id>0&&id<=Controls::count?id:0);}
    void unlink(int id){
        arm(0);
        for(auto& target:mapping){
            int match=id;
            target.compare_exchange_strong(match,0);
        }
    }
    int link(int id) const {
        if(armed.load())return -2;
        for(int i=0;i<16*128;i++)if(mapping[i].load()==id)return i%128;
        return -1;
    }
    static double scaled(const Control& p,int raw){
        return p.normalized(p.plain(raw/127.));
    }
    void controller(Controls& controls,Message m){
        int cc=m.a;
        if(cc<2||cc>=120||cc==32||cc==64)return;
        auto& target=mapping[(m.status&15)*128+cc];
        int learn=armed.exchange(0);
        if(learn)target.store(learn);
        int i=target.load()-1;
        if(i<0)return;
        controls.apply(i,scaled(controls.params[i],m.b));
        updates[i].store(m.b);
    }
    unsigned char status=0,first=0;
    bool partial=false;
    void byte(unsigned char value){
        if(value>=0xf8)return; // MIDI clock and active sensing can interrupt a message.
        if(value&128){
            status=value<0xf0?value:0;
            partial=false;
            return;
        }
        if(!status||(status&0xe0)==0xc0)return; // program and channel pressure
        if(!partial){partial=true;first=value;return;}
        partial=false;
        if(overflow.load())return;
        unsigned n=head.load(),next=(n+1)%queue.size();
        if(next==tail.load()){overflow.store(true);return;}
        queue[n]={status,first,value};
        head.store(next);
    }
    void render(Controls& controls){
        auto& synth=controls.synth;
        if(overflow.load()){
            tail.store(head.load());synth.panic();overflow.store(false);return;
        }
        const unsigned end=head.load();
        while(tail.load()!=end){
            unsigned i=tail.load();
            auto m=queue[i];
            tail.store((i+1)%queue.size());
            // IDs 0..127 belong to the graphical keys.
            int id=128+(m.status&15)*128+m.a;
            switch(m.status&0xf0){
                case 0x80:synth.off(id);break;
                case 0x90:if(m.b)synth.on(id,m.a,m.b/127.);else synth.off(id);break;
                case 0xa0:synth.pressure(id,m.b/127.);break;
                case 0xb0:
                    if(m.a==1){synth.blend=m.b/127.;updates[0].store(m.b);}
                    controller(controls,m);
                    if(m.a==64)synth.sustain(m.b>=64);
                    if(m.a==120||m.a==123)synth.panic();
                    break;
                case 0xe0:synth.bend((m.a+128*m.b-8192)/4096.);break;
            }
        }
    }
};
}
