#pragma once
#include "core.hpp"
#include <atomic>
#include <array>
namespace fuub {
// One MIDI source per port. Keep OS callbacks independent of the GUI queue.
struct MidiInput {
    struct Message { unsigned char status,a,b; };
    std::array<Message,512> queue{};
    std::atomic<unsigned> head{0},tail{0};
    std::atomic<bool> overflow{false};
    std::atomic<int> wheel{-1};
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
    void render(Synth& synth){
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
                    if(m.a==1){synth.blend=m.b/127.;wheel.store(m.b);}
                    if(m.a==64)synth.sustain(m.b>=64);
                    if(m.a==120||m.a==123)synth.panic();
                    break;
                case 0xe0:synth.bend((m.a+128*m.b-8192)/4096.);break;
            }
        }
    }
};
}
