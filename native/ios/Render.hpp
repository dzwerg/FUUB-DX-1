#pragma once
#include "../core.hpp"
namespace fuub {
struct Render {
    Synth synth;
    void midi(const unsigned char* bytes, unsigned size){
        if(size<3) return;
        const int status=bytes[0]&240, key=bytes[1];
        const int id=(bytes[0]&15)*128+key;
        if(status==144&&bytes[2]) synth.on(id,key,bytes[2]/127.);
        if(status==128||(status==144&&!bytes[2])) synth.off(id);
        if(status==176&&(key==120||key==123)) synth.panic();
        if(status==160) synth.pressure(id,bytes[2]/127.);
        if(status==224) synth.bend((bytes[2]*128+bytes[1]-8192)/4096.);
        if(status==176&&key==64) synth.sustain(bytes[2]>=64);
        if(status==176&&key==1) synth.blend=bytes[2]/127.;
    }
    void write(float* left,float* right,unsigned begin,unsigned end){
        for(unsigned i=begin;i<end;++i) left[i]=right[i]=synth.tick();
    }
};
}
