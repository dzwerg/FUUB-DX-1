#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <string>
#include <vector>

namespace fuub::ui {
#include "glyphs.inc"
using Color=uint32_t;
constexpr int W=1140,H=710;
constexpr Color dark=0x101419,metal=0x30363c,ice=0x67ebd3,amber=0xff884e,
    paper=0xf4efe2,gray=0xa4afb8,black=0x080c10,edge=0x495159;
inline Color mix(Color a,Color b,double x){
    int k=int(std::clamp(x,0.,1.)*256);
    return ((((a&0xff00ff)*(256-k)+(b&0xff00ff)*k)>>8)&0xff00ff)|
        ((((a&0xff00)*(256-k)+(b&0xff00)*k)>>8)&0xff00);
}
struct Canvas {
    std::vector<Color> data=std::vector<Color>(W*H);
    void pixel(int x,int y,Color c,double a=1){
        if(unsigned(x)>=W||unsigned(y)>=H) return;
        auto& dst=data[y*W+x];
        dst=a>=1?c:mix(dst,c,a);
    }
    void box(int x,int y,int w,int h,Color c){
        if(w<=0||h<=0) return;
        for(int i=std::max(y,0);i<std::min(y+h,H);i++)
            std::fill(data.begin()+i*W+std::clamp(x,0,W),data.begin()+i*W+std::clamp(x+w,0,W),c);
    }
    void gradient(int x,int y,int w,int h,Color a,Color b){
        for(int i=0;i<h;i++) box(x,y+i,w,1,mix(a,b,double(i)/h));
    }
    void dot(double x,double y,double r,Color color){
        for(int j=int(y-r-1);j<=y+r+1;j++) for(int i=int(x-r-1);i<=x+r+1;i++){
            double a=r+.5-std::hypot(i-x,j-y);
            if(a>0) pixel(i,j,color,a);
        }
    }
    void line(double x,double y,double u,double v,Color c,double width=1.5){
        int steps=int(std::max(std::abs(x-u),std::abs(y-v)))+1;
        for(int i=0;i<=steps;i++) dot(x+(u-x)*i/steps,y+(v-y)*i/steps,width/2,c);
    }
    void text(int x,int y,std::string s,int height,Color color,bool center=false,int track=1){
        const double scale=height/20.;
        auto glyph=[](char c){if(c>='a'&&c<='z')c=char(c-'a'+'A');auto a=std::strchr(alphabet,c);return a?int(a-alphabet):0;};
        if(center) for(char c:s) x-=int(std::round(widths[glyph(c)]*scale+track))/2;
        for(char c:s){
            int n=glyph(c);
            for(int j=0;j<24*scale;j++) for(int i=0;i<30*scale;i++){
                double a=0;
                for(int yy=0;yy<3;yy++) for(int xx=0;xx<3;xx++){
                    int u=int((i+(xx+.5)/3)/scale),v=int((j+(yy+.5)/3)/scale);
                    if(u<30&&v<24) a+=ink[n][v*30+u];
                }
                if(a) pixel(x+i,y+j,color,a/(255*9));
            }
            x+=int(std::round(widths[n]*scale+track));
        }
    }
    void inset(int x,int y,int w,int h){
        box(x,y,w,h,edge);box(x,y,w,h-1,black);box(x+2,y+2,w-4,h-4,0x10191d);
    }
};
}
