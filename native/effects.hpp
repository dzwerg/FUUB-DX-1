#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <vector>

namespace fuub {
// All storage belongs to the instance and is sized outside the callback.
class Effects {
    struct Line {
        std::vector<float> data;
        size_t pos{};
        double low{};
        void clear(){
            std::fill(data.begin(),data.end(),0.f);
            pos=0;
            low=0;
        }
    };
    Line ring;
    std::array<Line,4> room;
    double rate{},phase{},chorus{},reverb{};
public:
    void prepare(double sr){
        rate=sr;
        ring.data.resize(size_t(std::ceil(.04*sr)));
        constexpr double seconds[]{.0297,.0371,.0411,.0437};
        for(size_t i=0;i<room.size();++i)
            room[i].data.resize(size_t(std::round(seconds[i]*sr)));
        panic();
    }
    void set(double c,double r){
        if(!c && chorus) std::fill(ring.data.begin(),ring.data.end(),0.f);
        if(!r && reverb) for(auto& line:room) line.clear();
        chorus=c;
        reverb=r;
    }
    void panic(){
        phase=0;
        ring.clear();
        for(auto& line:room) line.clear();
    }
    float process(double x){
        if(!rate) return float(x);
        if(chorus){
            const auto length=ring.data.size();
            const double read=std::fmod(ring.pos+length-rate*(.016+.004*std::sin(phase)),length);
            const auto a=size_t(read);
            const double f=read-a;
            const double delayed=ring.data[a]*(1-f)+ring.data[(a+1)%length]*f;
            ring.data[ring.pos]=float(x);
            ring.pos=(ring.pos+1)%length;
            phase=std::fmod(phase+6.283185307179586*.65/rate,6.283185307179586);
            x+=.5*chorus*(delayed-x);
        }
        if(reverb){
            double wet=0;
            for(auto& line:room){
                const double y=line.data[line.pos];
                line.low+=.6*(y-line.low);
                const double next=.28*x+.72*line.low;
                line.data[line.pos]=std::abs(next)<1e-10?0:float(next);
                line.pos=(line.pos+1)%line.data.size();
                wet+=.25*y;
            }
            x+=.65*reverb*(wet-x);
        }
        return float(x);
    }
};
}
