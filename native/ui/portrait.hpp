#pragma once
#include "panel.hpp"

namespace fuub::ui {
// A single map drives both compositing and hit testing. Keep captured
// gestures in their original coordinate space when a finger leaves a tile.
struct Region {
    int u,v,sw,sh,x,y,w,h;
    bool contains(int a,int b) const {return a>=x&&a<x+w&&b>=y&&b<y+h;}
    int column(int a) const {return u+(a-x)*sw/w;}
    int row(int b) const {return v+(b-y)*sh/h;}
};
struct Portrait {
    static constexpr int width=710,height=1100,keys=935;
    static constexpr Region normal{0,0,W,H,0,0,W,H};
    static constexpr Region header[]={
        {0,0,510,77,0,0,412,67},
        {828,0,312,77,412,0,298,67},
        {26,79,530,69,10,75,690,84},
        {558,79,556,69,10,163,690,84},
        {26,561,1088,133,10,keys,690,155}
    };
    static constexpr Region editor[]={
        {26,158,410,257,10,256,420,264},
        {863,200,251,215,437,275,263,225},
        {448,158,666,42,10,528,690,47},
        {448,200,415,215,10,575,414,222},
        {435,427,298,122,432,575,268,109},
        {26,427,292,122,432,687,268,110},
        {318,427,117,122,89,805,116,122},
        {733,427,201,122,212,805,201,122},
        {934,427,180,122,419,805,180,122}
    };
    template<class F>static void each(bool gallery,F fn){
        for(auto region:header)fn(region);
        if(!gallery){for(auto region:editor)fn(region);return;}
        fn(Region{26,158,610,42,10,256,491,50});
        fn(Region{956,158,158,42,501,256,199,50});
        for(int i=0;i<8;i++)
            fn(Region{37+532*(i%2),200+86*(i/2),532,85,10,307+77*i,690,76});
    }
    static Region hit(bool gallery,int x,int y){
        Region result{-1,-1,0,0,0,0,1,1};
        each(gallery,[&](Region r){if(r.contains(x,y))result=r;});
        return result;
    }
    std::vector<Color> data;
    void render(const Panel& panel){
        data.assign(width*height,metal);
        each(panel.browsing,[&](Region r){
            for(int y=r.y;y<r.y+r.h;y++){
                const auto* src=panel.data.data()+r.row(y)*W;
                for(int x=r.x;x<r.x+r.w;x++)data[y*width+x]=src[r.column(x)];
            }
        });
    }
};
}
