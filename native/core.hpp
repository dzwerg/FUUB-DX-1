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
    int id{};
    double velocity{},step{},off{-1};
    uint64_t samples{};
    Layer layer[2]{};
};
class Synth {
    std::array<Note,16> notes{};
    uint64_t serial{};
    double sr=48000,g=std::tan(tau*.5*9000/48000);
public:
    double blend=.5;
    void panic(){notes={};}
    void prepare(double rate){
        panic();
        sr=rate;
        g=std::tan(tau*.5*std::min(.45,9000/sr));
    }
    void on(int id,int pitch,double velocity){
        auto it=std::min_element(notes.begin(),notes.end(),[](auto& a,auto& b){
            return a.serial<b.serial;
        });
        *it=Note{};
        it->serial=++serial;
        it->id=id;
        it->velocity=std::clamp(velocity,0.,1.);
        it->step=tau*440*std::exp2((pitch-69)/12.)/sr;
    }
    void off(int id){
        Note* first=nullptr;
        for(auto& n:notes)
            if(n.serial&&n.id==id&&n.off<0&&(!first||n.serial<first->serial)) first=&n;
        if(first) first->off=first->samples/sr;
    }
    float tick(){
        double sum=0;
        for(auto& n:notes) if(n.serial){
            double t=n.samples++/sr;
            if(n.off>=0&&t-n.off>=.42){n.serial=0;continue;}
            for(int i=0;i<2;++i)
                sum+=n.layer[i].render(defaults[i],n.step,t,n.off,g,sr)*
                    (i?blend:1-blend)*2*n.velocity*.75/32;
        }
        return float(.45*std::tanh(3*sum));
    }
};
}
