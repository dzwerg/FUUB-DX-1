#include "portrait.hpp"
#include <fstream>
#include <iostream>

int main(int argc,char** argv){
    using namespace fuub;
    using namespace fuub::ui;
    Controls controls;
    double values[Controls::count];
    for(int i=0;i<Controls::count;i++)values[i]=controls.params[i].normalized(controls.params[i].initial);
    Panel p({controls.params,[&](int i){return values[i];},
        [&](int i,double n){values[i]=n;},[](int,bool){},[](int,bool){},[]{}});
    Portrait surface;
    auto capture=[&](int i){
        surface.render(p);
        if(argc>i){
            std::ofstream out(argv[i],std::ios::binary);
            out<<"P6\n"<<Portrait::width<<" "<<Portrait::height<<"\n255\n";
            for(auto color:surface.data)for(int shift:{16,8,0})out.put(char(color>>shift));
        }
    };
    auto click=[&](int x,int y){
        Region r=Portrait::hit(p.browsing,x,y);
        p.down(r.column(x),r.row(y));p.up();p.paint();
    };
    p.paint();capture(1);
    click(260,112);
    if(p.part!=1)return 1;
    for(int n=0;n<32;n++){
        click(71,277);
        if(!p.browsing)return 2;
        if(!n)capture(2);
        click(95+172*(n%4),345+77*(n/4));
        if(p.browsing||p.get(72)!=n+1||p.get(6)!=5)return 3;
    }
    click(635,550);
    if(p.env!=2)return 4;
    std::cout<<"PASS portrait engine, all 32 tiles and filter tab\n";
}
