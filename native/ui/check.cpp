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
    std::cout<<"PASS 32 panels, knob, A/B isolation, key and gesture release\n";
}
