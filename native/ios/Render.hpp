#pragma once
#include "../controls.hpp"
#include <atomic>
namespace fuub {
struct Render {
    Controls controls;
    Synth& synth=controls.synth;
    std::array<std::atomic<float>,Controls::count> values{};
    std::atomic<bool> changed{false};

    Render(){
        for(int i=0;i<Controls::count;++i) values[i]=float(controls.params[i].initial);
    }
    bool parameter(uint64_t address,float value,bool realtime=false){
        if(!address||address>Controls::count||!std::isfinite(value)) return false;
        const auto i=address-1;
        const auto& p=controls.params[i];
        double v=std::clamp(double(value),p.min,p.max);
        if(p.steps) v=std::round(v);
        values[i].store(float(v));
        if(realtime) p.assign(v);
        else changed.store(true);
        return true;
    }
    void beginBlock(){
        if(changed.exchange(false)){
            for(int i=0;i<Controls::count;++i){
                const auto& p=controls.params[i];
                p.assign(std::clamp(double(values[i].load()),p.min,p.max));
            }
        }
    }
    void midi(const unsigned char* bytes, unsigned size){
        if(!bytes||size<3||bytes[1]>127||bytes[2]>127) return;
        const int status=bytes[0]&240, key=bytes[1];
        const int id=(bytes[0]&15)*128+key;
        if(status==144&&bytes[2]) synth.on(id,key,bytes[2]/127.);
        if(status==128||(status==144&&!bytes[2])) synth.off(id);
        if(status==176&&(key==120||key==123)) synth.panic();
        if(status==160) synth.pressure(id,bytes[2]/127.);
        if(status==224) synth.bend((bytes[2]*128+bytes[1]-8192)/4096.);
        if(status==176&&key==64) synth.sustain(bytes[2]>=64);
        if(status==176&&key==1) parameter(1,bytes[2]/127.f,true);
    }
    void write(float* left,float* right,unsigned begin,unsigned end){
        for(unsigned i=begin;i<end;++i) left[i]=right[i]=synth.tick();
    }
};
}
