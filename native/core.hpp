#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>

namespace fuub {
constexpr double tau=6.283185307179586;
struct Routing { int input[6], carriers, count, from, to; };
struct Operator { double ratio,level,attack,decay,sustain,release; };
struct Patch { int algorithm; double feedback; Operator op[6]; };
#include "generated.inc"

struct Layer {
    double phase[6]{}, value[6]{}, s1{},s2{};
    double render(const Patch& p,double step,double age,double off,double g,double sr) {
        const auto& r=routes[p.algorithm];
        double feedback=value[r.from]*p.feedback, sum=0;
        for(int i=5;i>=0;--i){
            const auto& op=p.op[i];
            double t=off<0?age:off;
            const double attack=std::round(op.attack*sr)/sr;
            double env=t<attack?t/attack:
                1+(op.sustain-1)*std::min(1.,(t-attack)/op.decay);
            if(off>=0) env*=std::max(0.,1-(age-off)/op.release);
            double mod=i==r.to?feedback:0;
            for(int j=i+1;j<6;++j) if(r.input[i]&(1<<j)) mod+=value[j];
            value[i]=env*op.level*std::sin(phase[i]+tau*mod);
            phase[i]=std::fmod(phase[i]+step*op.ratio,tau);
            if(r.carriers&(1<<i)) sum+=value[i];
        }
        const double k=std::sqrt(2.);
        double band=(s1+g*(sum/r.count-s2))/(1+g*(g+k));
        double low=s2+g*band;
        s1=2*band-s1;
        s2=2*low-s2;
        return low*(off<0?1:std::max(0.,1-(age-off)/.4));
    }
};
struct Note {
    uint64_t serial{};
    int id{}, mask{};
    bool held{};
    double velocity{},step{},off{-1},pressure{};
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
    double bendRatio=1, sr=48000,g=std::tan(tau*.5*9000/48000);
    void remove(Note& n){
        used-=n.paths();
        n.serial=0;
    }
public:
    double blend=.5;
    Mode mode=Mode::Dual;
    int split=66;
    int paths() const { return used; }
    void panic(){
        notes={};
        used=0;
        pedal=false;
        bendRatio=1;
    }
    void prepare(double rate){
        panic();
        sr=rate;
        g=std::tan(tau*.5*std::min(.45,9000/sr));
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
        it->step=tau*440*std::exp2((pitch-69)/12.)/sr;
        used+=needed;
    }
    void off(int id){
        Note* first=nullptr;
        for(auto& n:notes)
            if(n.serial&&n.id==id&&n.held&&(!first||n.serial<first->serial)) first=&n;
        if(!first) return;
        first->held=false;
        if(!pedal) first->off=first->samples/sr;
    }
    void pressure(int id,double value){
        for(auto& n:notes) if(n.serial&&n.id==id) n.pressure=std::clamp(value,0.,1.);
    }
    void sustain(bool down){
        pedal=down;
        if(!down) for(auto& n:notes)
            if(n.serial&&!n.held&&n.off<0) n.off=n.samples/sr;
    }
    void bend(double semitones){bendRatio=std::exp2(std::clamp(semitones,-24.,24.)/12);}
    float tick(){
        double sum=0;
        for(auto& n:notes) if(n.serial){
            double t=n.samples++/sr;
            if(n.off>=0&&t-n.off>=.42){remove(n);continue;}
            for(int i=0;i<2;++i) if(n.mask&(1<<i)){
                const double weight=n.mask==3?2*(i?blend:1-blend):1;
                sum+=n.layer[i].render(defaults[i],n.step*bendRatio,t,n.off,g,sr)*
                    weight*n.velocity*(.75+.25*n.pressure)/32;
            }
        }
        return float(.45*std::tanh(3*sum));
    }
};
}
