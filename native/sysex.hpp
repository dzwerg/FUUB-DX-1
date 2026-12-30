#pragma once
// DX7 single (VCED) and bank (VMEM). Command thread only.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <vector>

namespace fuub::dx {
using Byte=std::uint8_t;
using Voice=std::array<Byte,155>;
using Part=std::array<double,66>;
struct File {
    unsigned channel{};
    std::vector<Voice> voices;
    unsigned selected{};
};

// Each group is one packed byte. Map field positions explicitly since
// detune is adjacent to rate scaling in VMEM but last in VCED.
template<class Field>
bool fields(Field field){
    for(int op=0;op<6;++op){
        const int base=21*op;
        for(int i=0;i<11;++i) if(!field(base+i,99)) return false;
        if(!field(base+11,3,2,base+12,3)||!field(base+13,7,3,base+20,14)||
           !field(base+14,3,2,base+15,7)||!field(base+16,99)||
           !field(base+17,1,1,base+18,31)||!field(base+19,99)) return false;
    }
    for(int i=126;i<134;++i) if(!field(i,99)) return false;
    if(!field(134,31)||!field(135,7,3,136,1)) return false;
    for(int i=137;i<=140;++i) if(!field(i,99)) return false;
    if(!field(141,1,1,142,5,143,7)||!field(144,48)) return false;
    for(int i=145;i<155;++i) if(!field(i,127)) return false;
    return true;
}

inline bool read(const std::string& path,unsigned slot,File& result){
    std::ifstream in(path,std::ios::binary);
    std::array<Byte,4105> bytes{};
    in.read(reinterpret_cast<char*>(bytes.data()),bytes.size());
    const auto n=in.gcount();
    const bool bank=n==4104;
    if(in.bad()||(!bank&&n!=163)||slot>=(bank?32u:1u)||bytes[0]!=240||
       bytes[1]!=67||bytes[2]>=16||bytes[3]!=(bank?9:0)||bytes[4]!=(bank?32:1)||
       bytes[5]!=(bank?0:27)||bytes[n-1]!=247) return false;
    unsigned total=0;
    for(int i=6;i<n-1;++i){
        if(bytes[i]>127) return false;
        total+=bytes[i];
    }
    if(total&127) return false;
    File next;
    next.channel=bytes[2];
    next.selected=slot;
    next.voices.resize(bank?32:1);
    int pos=6;
    for(auto& v:next.voices){
        if(!bank) std::copy_n(bytes.begin()+6,155,v.begin());
        if(!fields([&](int a,int limit,int shift=7,int b=-1,int maxB=0,int c=-1,int maxC=0){
            if(bank){
                const int x=bytes[pos++];
                v[a]=Byte(x&((1<<shift)-1));
                if(b>=0) v[b]=Byte(c>=0?(x>>shift)&7:x>>shift);
                if(c>=0) v[c]=Byte(x>>4);
            }
            return v[a]<=limit && (b<0||v[b]<=maxB) && (c<0||v[c]<=maxC);
        })) return false;
    }
    result=std::move(next);
    return true;
}

inline Part parameters(const Voice& v){
    Part p{};
    p[0]=v[134]+1;
    p[1]=v[135]/7.;
    p[8]=1;
    p[12]=1;
    p[13]=4;
    p[16]=1;
    auto time=[](int rate){return .004*std::exp2((99-rate)/10.);};
    for(int i=0;i<6;++i){
        const auto x=v.data()+21*(5-i);
        auto o=p.data()+18+8*i;
        o[0]=x[17];
        o[1]=x[17]?1:(x[18]?double(x[18]):.5)*(1+x[19]/100.);
        o[2]=x[17]?std::pow(10.,x[18]%4+x[19]/100.):440;
        o[3]=x[16]/99.;
        o[4]=time(x[0]); o[5]=time(x[1]); o[6]=x[6]/99.; o[7]=time(x[3]);
    }
    return p;
}

inline Voice encode(const double* p,const Voice* original){
    Voice v{};
    Part prior{};
    if(original){
        v=*original;
        prior=parameters(v);
    }else{
        const Byte global[]={99,99,99,99,50,50,50,50,0,0,1,35,0,0,0,0,0,3,24,
                             'F','U','U','B',' ','D','X','-','1',' '};
        std::copy_n(global,29,v.begin()+126);
    }
    if(!original||p[0]!=prior[0]) v[134]=Byte(p[0]-1);
    if(!original||p[1]!=prior[1]) v[135]=Byte(std::round(p[1]*7));
    auto rate=[](double t){
        return Byte(std::clamp(std::round(99-10*std::log2(std::max(.004,t)/.004)),0.,99.));
    };
    for(int i=0;i<6;++i){
        auto x=v.data()+21*(5-i);
        const double *o=p+18+i*8, *before=prior.data()+18+i*8;
        if(!original){x[2]=x[4]=99;x[8]=39;x[20]=7;}
        if(!original||o[4]!=before[4]) x[0]=rate(o[4]);
        if(!original||o[5]!=before[5]) x[1]=rate(o[5]);
        if(!original||o[7]!=before[7]) x[3]=rate(o[7]);
        if(!original||o[6]!=before[6]) x[5]=x[6]=Byte(std::round(99*o[6]));
        if(!original||o[3]!=before[3]) x[16]=Byte(std::round(99*o[3]));
        const int active=o[0]?2:1;
        if(!original||o[0]!=before[0]||o[active]!=before[active]){
            x[17]=Byte(o[0]);
            const double f=o[0]?std::clamp(std::log10(o[2]),0.,3.99):o[1];
            x[18]=Byte(std::min(31.,std::floor(f)));
            const double delta=o[0]?f-x[18]:f/(x[18]?double(x[18]):.5)-1;
            x[19]=Byte(std::clamp(std::round(100*delta),0.,99.));
        }
    }
    return v;
}

inline bool write(const std::string& path,const double* part,const File& source,bool bank){
    const auto& voices=source.voices;
    const auto v=encode(part,voices.empty()?nullptr:&voices[source.selected]);
    std::vector<Byte> bytes{240,67,Byte(source.channel),Byte(bank?9:0),Byte(bank?32:1),Byte(bank?0:27)};
    if(!bank) bytes.insert(bytes.end(),v.begin(),v.end());
    else for(unsigned i=0;i<32;++i){
        const auto& x=voices.size()==32&&i!=source.selected?voices[i]:v;
        fields([&](int a,int,int shift=7,int b=-1,int=0,int c=-1,int=0){
            bytes.push_back(Byte(x[a]|(b<0?0:x[b]<<shift)|(c<0?0:x[c]<<4)));
            return true;
        });
    }
    unsigned sum=0;
    for(size_t i=6;i<bytes.size();++i) sum+=bytes[i];
    bytes.push_back(Byte((-sum)&127));
    bytes.push_back(247);
    std::ofstream out(path,std::ios::binary);
    return bool(out.write(reinterpret_cast<const char*>(bytes.data()),bytes.size()).flush());
}
}
