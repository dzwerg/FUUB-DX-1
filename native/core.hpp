#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>

#include "layer.hpp"
#include "effects.hpp"

namespace fuub {
struct Note {
    uint64_t serial{};
    int id{}, mask{};
    bool held{};
    double velocity{},tail{},off{-1},pressure{};
    uint64_t samples{};
    Layer layer[2]{};
    int paths() const { return mask==3?2:1; }
};
enum class Mode { Single, Dual, Split };
class Synth {
    std::array<Note,32> notes{};
    uint64_t serial{};
    int used{};
    bool pedal{};
    double bendRatio=1, sr=48000;
    void remove(Note& n){
        used-=n.paths();
        n.serial=0;
    }
public:
    Effects fx;
    Patch parts[2]{defaults[0],defaults[1]};
    double blend=.5;
    Mode mode=Mode::Dual;
    int split=66;
    int paths() const { return used; }
    void panic(){
        for(auto& n:notes) n.serial=0;
        fx.panic();
        used=0;
        pedal=false;
        bendRatio=1;
    }
    void prepare(double rate){
        panic();
        sr=rate;
        fx.prepare(sr);
    }
    void on(int id,int pitch,double velocity){
        const int mask=mode==Mode::Dual?3:mode==Mode::Split&&pitch>=split?2:1;
        const int needed=mask==3?2:1;
        while(used+needed>32){
            Note* oldest=nullptr;
            for(auto& n:notes) if(n.serial&&(!oldest||n.serial<oldest->serial)) oldest=&n;
            remove(*oldest);
        }
        auto it=std::find_if(notes.begin(),notes.end(),[](auto& n){return !n.serial;});
        *it=Note{};
        it->serial=++serial;
        it->mask=mask;
        it->held=true;
        it->id=id;
        it->velocity=std::clamp(velocity,0.,1.);
        const double hz=440*std::exp2((pitch-69)/12.);
        for(int i=0;i<2;++i) if(mask&(1<<i)){
            it->layer[i].prepare(parts[i],hz,sr);
            it->tail=std::max(it->tail,it->layer[i].tail);
        }
        used+=needed;
    }
    void off(int id){
        Note* first=nullptr;
        for(auto& n:notes)
            if(n.serial&&n.id==id&&n.held&&(!first||n.serial<first->serial)) first=&n;
        if(!first) return;
        first->held=false;
        if(!pedal) first->off=double(first->samples);
    }
    void pressure(int id,double value){
        for(auto& n:notes) if(n.serial&&n.id==id) n.pressure=std::clamp(value,0.,1.);
    }
    void sustain(bool down){
        pedal=down;
        if(!down) for(auto& n:notes)
            if(n.serial&&!n.held&&n.off<0) n.off=double(n.samples);
    }
    void bend(double semitones){bendRatio=std::exp2(std::clamp(semitones,-24.,24.)/12);}
    float tick(){
        float sum=0;
        for(auto& n:notes) if(n.serial){
            double t=double(n.samples++);
            if(n.off>=0&&t-n.off>=n.tail){remove(n);continue;}
            for(int i=0;i<2;++i) if(n.mask&(1<<i)){
                const double weight=n.mask==3?2*(i?blend:1-blend):1;
                const double gain=n.velocity*(.75+.25*n.pressure)/32;
                sum=float(sum+gain*weight*n.layer[i].render(bendRatio,t,n.off));
            }
        }
        return float(.45*std::tanh(3.*fx.process(sum)));
    }
};
}
