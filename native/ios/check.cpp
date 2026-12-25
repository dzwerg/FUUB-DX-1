#include "Render.hpp"
#include <iostream>
int main(){
    fuub::Render r;
    float left[256]{},right[256]{};
    unsigned char on[]={144,60,127},panic[]={176,123,0},mix[]={176,1,127};
    r.synth.prepare(48000);
    r.midi(on,2);
    r.write(left,right,0,20);
    r.midi(on,3);
    r.midi(mix,3);
    r.write(left,right,20,180);
    r.midi(panic,3);
    r.write(left,right,180,256);
    if(r.synth.blend!=1) return 1;
    double energy=0;
    for(int i=0;i<256;i++){
        if(left[i]!=right[i]) return 2;
        if((i<20||i>=180)&&left[i]!=0) return 3;
        energy+=left[i]*left[i];
    }
    if(!(energy>0)) return 4;
    std::cout<<"PASS stereo mobile render, MIDI offsets, CC and Panic\n";
}
