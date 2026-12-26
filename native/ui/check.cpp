#include "panel.hpp"
#include "../factory.hpp"
#include "memory.hpp"
#include <iostream>
int main(int argc,char** argv){
    using namespace fuub;
    if(argc==2&&std::string(argv[1])=="--dice"){
        uint32_t seed=123456789;
        PlainPatch patch{};
        patch[6]=5;patch[72]=22;
        std::cout.precision(17);
        for(int i=0;i<120;i++){
            roll(patch,Dice(i%10),i/60,(i/10)%6,seed);
            for(double value:patch)std::cout<<value<<" ";
            std::cout<<"\n";
        }
        return 0;
    }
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
    const int dice[][2]={{140,110},{270,110},{462,110},{651,179},{752,179},
                         {212,179},{372,448},{633,445},{1023,448},{523,110}};
    for(int part:{0,1}){
        click(part?225:60,110);
        p.op=4;
        std::vector<PlainPatch> states;
        for(int i=0;i<10;i++){
            PlainPatch expected;
            for(int j=0;j<Controls::count;j++)expected[j]=p.get(j);
            states.push_back(expected);
            auto seed=p.seed;
            roll(expected,Dice(i),part,4,seed);
            click(dice[i][0],dice[i][1]);
            if(gestures||notes||p.seed!=seed)return 32;
            for(int j=0;j<Controls::count;j++)
                if(std::abs(p.get(j)-expected[j])>1e-8)return 33;
        }
        while(!states.empty()){
            click(965,40);
            for(int j=0;j<Controls::count;j++)
                if(p.get(j)!=states.back()[j])return 34;
            states.pop_back();
        }
    }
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
    if(p.pianoPitch(70,600)!=49||p.pianoPitch(70,665)!=48||p.pianoPitch(1104,665)!=83)return 22;
    p.touchKey(1,70,600,true);p.touchKey(2,70,600,true);
    p.touchKey(3,400,665,true);
    if(notes!=2)return 23;
    p.endTouch(1);
    if(notes!=2)return 24;
    p.touchKey(2,400,665);
    if(notes!=1)return 25;
    p.touchKey(2,10,10);
    p.endTouch(3);
    if(notes)return 26;
    p.touchKey(2,1104,665);
    if(notes!=1)return 27;
    p.release();
    if(notes||p.endTouch(2))return 28;
    if(argc==2){
        if(!std::filesystem::create_directory(argv[1]))return 16;
        ui::Bank bank{argv[1],controls.params};
        p.io.memory=[&](int slot,bool save,auto& snapshot){return bank.access(slot,save,snapshot);};
        p.paint();
        for(char key:std::string("AA DG"))p.typing(key,true);
        if(notes!=3)return 18;
        p.down(402,665);
        p.typing('A',false);
        if(notes!=3)return 19;
        p.up();
        if(notes!=2)return 20;
        p.release();
        if(notes)return 21;
        click(780,38);
        if(!p.confirm)return 9;
        click(655,40);
        if(p.slot!=2||p.confirm)return 10;
        click(780,38);click(780,38);
        if(p.message!="SAVED")return 11;
        click(400,179);click(700,37);
        if(p.message!="LOADED"||p.get(72)!=31||gestures)return 12;
        click(965,40);
        if(p.get(72)!=32)return 13;
        click(780,38);click(780,38);
        if(p.message!="SAVED")return 14;
        click(655,40);click(700,37);
        if(p.message!="EMPTY / INVALID"||p.get(72)!=32)return 15;
        std::ofstream(bank.root/"Slot-3.fuub")<<"FUUB1\n0.1\n";
        double before=values[0];
        click(700,37);
        if(p.message!="EMPTY / INVALID"||values[0]!=before)return 17;
        int armed=0;
        p.io.arm=[&](int id){armed=id;};
        p.io.learnStatus=[&](int){return armed?-2:-1;};
        p.io.unmap=[&](int){armed=0;};
        p.paint();
        click(1020,530);
        if(!p.midiPage)return 29;
        click(400,179);click(610,45);
        if(armed!=73)return 30;
        click(1020,530);
        if(armed||p.midiPage)return 31;
    }
    for(int n=0;n<128;n++){
        click(485,35);
        if(p.sound!=n||gestures)return 32;
        for(int i=0;i<Controls::count;i++)
            if(std::abs(p.get(i)-factory[n].values[i])>1e-8)return 33;
    }
    click(350,25);
    if(p.sound!=0)return 34;
    std::cout<<"PASS all dice, chained Undo, 32 panels, knob, A/B isolation, key and gesture release\n";
}
