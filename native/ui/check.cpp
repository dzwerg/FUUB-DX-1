#include "panel.hpp"
#include <iostream>
int main(){
    using namespace fuub;
    Controls controls;
    double values[Controls::count];
    int gestures=0,notes=0;
    for(int i=0;i<Controls::count;i++) values[i]=controls.params[i].normalized(controls.params[i].initial);
    ui::Panel p({controls.params,[&](int i){return values[i];},
        [&](int i,double n){values[i]=n;controls.apply(i,n);},
        [&](int,bool start){gestures+=start?1:-1;},
        [&](int,bool start){notes+=start?1:-1;},[&]{notes=0;}});
    for(int i=0;i<32;i++){
        values[6]=i/31.;
        p.paint();
        if(p.get(6)!=i+1) return 1;
    }
    p.down(402,180);p.up();
    if(values[6]!=0)return 2;
    p.down(79,480);p.move(79,400);p.up();
    if(!values[8]||values[74])return 3;
    p.down(45,665);p.up();
    if(notes||gestures)return 4;
    auto click=[&](int x,int y){p.down(x,y);p.up();p.paint();};
    click(225,110);
    for(int n=0;n<32;n++){
        click(85,180);
        if(!p.browsing)return 5;
        click(66+133*(n%8),225+86*(n/8));
        if(p.browsing||p.get(72)!=n+1||p.get(6)!=1)return 6;
    }
    click(965,40);
    if(p.get(72)!=31||gestures||notes)return 7;
    click(85,180);click(1050,176);
    if(p.browsing||p.get(72)!=31)return 8;
    std::cout<<"PASS 32 panels, knob, A/B isolation, key and gesture release\n";
}
