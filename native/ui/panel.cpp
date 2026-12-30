#include "../factory.hpp"
#include "panel.hpp"
namespace fuub::ui {
void Panel::die(int x,int y,int w,int h,Dice scope,const char* label){
    button(x,y,w,h,"",0,[this,scope]{
        auto& edit=remember();
        PlainPatch before;
        for(int i=0;i<Controls::count;i++)before[i]=io.params[i].plain(edit.prev[i]);
        auto next=before;
        roll(next,scope,part,op,seed);
        edit.fields.reset();
        for(int i=0;i<Controls::count;i++)if(next[i]!=before[i]){
            edit.fields.set(i);
            io.gesture(i,true);set(i,next[i]);io.gesture(i,false);
        }
    });
    int cx=x+(*label?17:w/2),cy=y+h/2;
    box(cx-8,cy-8,17,17,scope==dice_A?ice:scope==dice_B?amber:scope==dice_chaos?0xff6262:accent);
    for(int dx:{-4,4})for(int dy:{-4,4})dot(cx+dx,cy+dy,1.7,dark);
    dot(cx,cy,1.7,dark);
    if(*label)text(x+12+w/2,cy-5,label,10,paper,true,0);
}

static void positions(int alg,int left,int bottom,int width,int height,int *x,int *y){
    const auto& graph=routes[alg-1];
    int row[6]{},sizes[6]{},used[6]{},highest=0;
    for(int i=0;i<6;i++) for(int j=i+1;j<6;j++)
        if(graph.input[i]&(1<<j)) row[j]=std::max(row[j],row[i]+1);
    for(int n:row){++sizes[n];highest=std::max(n,highest);}
    for(int i=0;i<6;i++){
        x[i]=left+(2*(used[row[i]]++)+1)*width/(2*sizes[row[i]]);
        y[i]=highest?bottom-row[i]*height/highest:bottom-height/2;
    }
}

void Panel::gallery(){
    // Cover only the editor. Leave engine selectors, panic and keys playable.
    hits.push_back({26,158,1088,393,[](int,int){}});
    inset(26,158,1088,393);
    text(44,175,part?"ENGINE B   /   ALGORITHMS":"ENGINE A   /   ALGORITHMS",13,accent);
    button(1006,164,94,29,"CLOSE",0,[this]{browsing=false;});
    for(int n=0;n<32;n++){
        const auto& g=routes[n];
        int l=39+133*(n%8),t=201+86*(n/8),x[6],y[6];
        bool active=get(base())==n+1;
        box(l,t,129,82,active?accent:edge);
        box(l+2,t+2,125,78,active?mix(dark,accent,.13):dark);
        text(l+17,t+34,std::to_string(n+1),12,active?accent:paper,true);
        positions(n+1,l+32,t+63,92,51,x,y);
        line(l+34,t+73,l+121,t+73,accent);
        for(int i=0;i<6;i++){
            if(g.carriers&(1<<i))line(x[i],y[i],x[i],t+73,accent);
            for(int j=i+1;j<6;j++)if(g.input[i]&(1<<j))line(x[i],y[i],x[j],y[j],gray);
        }
        for(int i=0;i<6;i++){
            box(x[i]-5,y[i]-4,10,9,(g.carriers&(1<<i))?accent:paper);
            if(i==g.from)box(x[i]-2,y[i]-1,4,3,dark);
        }
        hits.push_back({l,t,129,82,[this,n](int,int){
            browsing=false;
            if(get(base())!=n+1)step(base(),n+1);
        }});
    }
}
void Panel::routing(){
    int id=base(),alg=int(get(id));
    const auto& graph=routes[alg-1];
    inset(26,158,410,257);
    button(40,165,108,28,"ALGORITHM",0,[this]{browsing=true;});
    text(156,168,(alg<10?"0":"")+std::to_string(alg),21,accent);
    button(341,165,36,28,"<",0,[=]{step(id,alg>1?alg-1:32);});
    button(383,165,36,28,">",0,[=]{step(id,alg%32+1);});
    int x[6],y[6];
    positions(alg,43,361,376,135,x,y);
    for(int j=0;j<6;j++){
        if(graph.carriers&(1<<j)) line(x[j],y[j],x[j],393,accent,2);
        for(int i=0;i<6;i++) if(graph.input[i]&(1<<j)){
            line(x[j],y[j]+13,x[i],y[i]-14,0x82979d,2);
            dot(x[i],y[i]-15,3,accent);
        }
    }
    line(53,393,407,393,accent,2);
    for(int i=0;i<6;i++){
        bool selected=i==op;
        box(x[i]-24,y[i]-14,48,28,selected?accent:0x567079);
        if(!selected) box(x[i]-23,y[i]-13,46,26,0x18272e);
        text(x[i],y[i]-6,"OP"+std::to_string(i+1),11,selected?dark:paper,true);
        hits.push_back({x[i]-26,y[i]-16,52,32,[this,i](int,int){op=i;env=0;}});
    }
    die(194,163,36,32,dice_algo);
    text(237,174,"FB "+std::to_string(graph.from+1)+" > "+std::to_string(graph.to+1),10,accent);
}
void Panel::envelope(){
    const int b=base(),o=b+18+op*8;
    const int e=env==0?o+4:env==1?b+10:b+14;
    inset(448,158,666,257);
    text(466,173,"OPERATOR 0"+std::to_string(op+1),12,accent);
    die(612,163,78,32,dice_op,"OP");
    die(696,163,110,32,dice_all,"ALL OP");
    const char* tabs[]={"OP ENV","VCA","FILTER"};
    for(int i=0;i<3;i++) button(830+i*90,165,86,28,tabs[i],env==i?accent:0,[=]{env=i;});
    for(int i=0;i<9;i++) box(469+i*47,209,1,125,0x26373e);
    for(int i=0;i<6;i++) box(469,209+25*i,377,1,0x26373e);
    int px=469,py=334;
    for(int i=0;i<4;i++){
        int id=e+i;
        int x=469+94*i+int(10+80*std::pow(io.read(id),.28));
        int y=i==0?209:i==3?334:334-int(125*get(e+2));
        if(i==2)x=741;
        for(int j=px;j<x;j++){
            int top=py+(y-py)*(j-px)/(x-px);
            box(j,top,1,334-top,mix(0x10191d,accent,.13));
        }
        line(px,py,x,y,accent,2);
        dot(x,y,5,accent);dot(x,y,2,black);
        hits.push_back({x-10,y-10,21,21,[this,id,i](int,int){
            begin(id);
            move=[this,i,id](int a,int b){
                if(i==2) io.change(id,std::clamp((334-b)/125.,0.,1.));
                else io.change(id,std::pow(std::clamp((a-479-94*i)/80.,0.,1.),1/.28));
            };
        }});
        px=x;py=y;
    }
    const char* labels[]={"ATTACK","DECAY","SUSTAIN","RELEASE"};
    for(int i=0;i<4;i++){
        int x=510+i*94;
        text(x,357,labels[i],10,gray,true);
        text(x,378,number(get(e+i))+(i==2?"":" S"),11,accent,true);
    }
    bool fixed=get(o)>0;
    button(878,208,99,30,"RATIO",!fixed?accent:0,[=]{step(o,0);});
    button(983,208,111,30,"FIXED HZ",fixed?accent:0,[=]{step(o,1);});
    knob(932,300,o+(fixed?2:1),fixed?"FREQ":"RATIO");
    knob(1041,300,o+3,"LEVEL");
    fader(885,359,203,b+1,"FEEDBACK");
}
void Panel::factorySelect(int id){
    sound=(id+128)%128;
    remember();
    for(int i=0;i<Controls::count;i++){
        io.gesture(i,true);
        set(i,factory[sound].values[i]);
        io.gesture(i,false);
    }
    message="";
    confirm=false;
}
void Panel::presets(){
    button(536,22,32,42,"<",0,[this]{slot=slot==1?16:slot-1;});
    text(604,36,"S"+std::to_string(slot),12,paper,true);
    button(636,22,32,42,">",0,[this]{slot=slot%16+1;});
    button(674,22,67,42,"LOAD",0,[this]{
        std::array<double,Controls::count> next{};
        if(!io.memory(slot,false,next)){message="EMPTY / INVALID";return;}
        const auto& prev=remember().prev;
        for(int i=0;i<Controls::count;i++) if(next[i]!=prev[i]){
            io.gesture(i,true);io.change(i,next[i]);io.gesture(i,false);
        }
        sound=-1;message="LOADED";
    });
    button(747,22,82,42,confirm?"CONFIRM":"SAVE",confirm?amber:0,[this]{
        if(!confirm){confirm=true;return;}
        confirm=false;
        std::array<double,Controls::count> values{};
        for(int i=0;i<Controls::count;i++)values[i]=io.read(i);
        message=io.memory(slot,true,values)?"SAVED":"SAVE ERROR";
    });
    text(704,66,message,10,accent,true);
}
void Panel::paint(){
    hits.clear();
    accent=part?amber:ice;
    gradient(0,0,W,H,0x353c44,0x161b22);
    box(0,0,W,5,black);
    text(25,21,"FYUB DX-1",20,paper);
    text(26,48,"DATENZWERGS EDELSCHROTT",8,gray);
    button(212,16,42,49,"<",0,[this]{factorySelect(sound<0?127:sound-1);});
    button(464,16,42,49,">",0,[this]{factorySelect(sound+1);});
    const std::string group=sound<0?"FACTORY":factory[sound].category;
    button(258,12,202,29,group+" >",accent,[this]{
        int next=sound+1;
        while(next<128&&sound>=0&&std::strcmp(factory[next].category,factory[sound].category)==0)++next;
        factorySelect(next);
    });
    text(359,49,sound<0?"USER / INIT":std::to_string(sound+1)+" "+factory[sound].name,11,paper,true);
    if(io.memory&&!midiPage)presets();
    else if(io.arm){
        int cc=io.learnStatus(target+1);
        std::string label=io.params[target].name;
        text(674,13,label.substr(0,29),10,gray,true);
        button(536,30,158,35,cc==-2?"CANCEL":cc>=0?"CC "+std::to_string(cc):"MIDI LEARN",
            cc==-2?amber:cc>=0?accent:0,[this]{io.arm(io.learnStatus(target+1)==-2?0:target+1);});
        button(701,30,128,35,"UNLINK",0,[this]{io.unmap(target+1);});
    }
    else for(int i=0;i<30;i++) box(541+i*9,28,5,30,0x171c22);
    button(840,22,82,42,part?"B > A":"A > B",0,[this]{
        const auto& prev=remember().prev;
        for(int i=0;i<66;i++){
            int j=6+66*(1-part)+i;
            io.gesture(j,true);io.change(j,prev[base()+i]);io.gesture(j,false);
        }
    });
    button(928,22,82,42,"UNDO",0,[this]{
        if(history.empty())return;
        const auto& edit=history.back();
        for(int i=0;i<Controls::count;i++) if(edit.fields[i]&&io.read(i)!=edit.prev[i]){
            io.gesture(i,true);io.change(i,edit.prev[i]);io.gesture(i,false);
        }
        history.pop_back();
    });
    button(1016,22,98,42,"PANIC",amber,[this]{panic();});
    box(26,79,1088,69,0x20262d);
    for(int i=0;i<2;i++){
        button(36+i*130,90,84,47,i?"ENGINE B":"ENGINE A",part==i?(i?amber:ice):0,[this,i]{part=i;},0);
        box(42+i*130,130,72,2,i?amber:ice);
        die(121+i*130,90,39,47,i?dice_B:dice_A);
    }
    fader(304,94,121,0,"BLEND");
    die(434,90,56,47,dice_everything);
    die(495,90,56,47,dice_chaos);
    const char* modes[]={"SINGLE","DUAL","SPLIT"};
    for(int i=0;i<3;i++) button(572+i*93,93,89,41,modes[i],get(1)==i?accent:0,[=]{step(1,i);});
    text(883,108,"SPLIT KEY",10,gray);
    button(973,94,36,39,"-",0,[=]{step(2,get(2)-1);});
    text(1037,105,number(get(2)),13,paper,true);
    button(1065,94,36,39,"+",0,[=]{step(2,get(2)+1);});
    routing();envelope();
    const int b=base();
    box(26,427,1088,122,0x252b32);
    knob(79,491,b+2,"HP HZ");knob(174,491,b+3,"LP HZ");knob(269,491,b+5,"RES");
    die(321,430,105,36,dice_filter,"FILTER");
    button(321,469,105,36,get(b+4)?"24 DB":"12 DB",0,[=]{step(b+4,1-get(b+4));});
    button(321,508,105,36,get(b+6)?"VINTAGE":"MODERN",0,[=]{step(b+6,1-get(b+6));});
    box(435,442,1,92,edge);
    knob(490,491,b+7,"ENV OCT");
    die(545,429,177,30,dice_lfo,"LFO");
    knob(586,501,b+8,"LFO HZ",17);knob(682,501,b+9,"LFO OCT",17);
    box(733,442,1,92,edge);
    knob(790,491,3,"CHORUS");knob(889,491,4,"REVERB");
    die(953,430,140,36,dice_fx,"FX");
    button(953,469,140,43,"FX BYPASS",get(5)?amber:0,[=]{step(5,1-get(5));});
    if(io.memory&&io.arm)button(953,516,140,31,midiPage?"SHOW SLOTS":"MIDI",midiPage?accent:0,[this]{
        midiPage=!midiPage;io.arm(0);
    });
    if(browsing)gallery();
    box(26,561,1088,133,black);
    auto piano=[this](int x,int w,int h,int pitch,bool sharp){
        gradient(x,567,w,h,(key==pitch||held[pitch])?accent:sharp?0x090b0d:0xc9c5b9,sharp?0x272c32:paper);
        box(x,567+h-4,w,4,sharp?black:0x979488);
        if(io.memory&&pitch>=60&&pitch<=72)
            text(x+w/2,sharp?612:646,std::string(1,letters[pitch-60]),11,sharp?paper:dark,true);
        if(pitch%12==0) text(x+w/2,662,"C"+std::to_string(pitch/12-1),10,dark,true);
        hits.push_back({x,567,w,h,[this,pitch](int,int){ key=pitch;if(!held[key])io.note(key,true); }});
    };
    int whites[]={0,2,4,5,7,9,11};
    for(int i=0;i<21;i++) piano(34+i*51,49,121,48+12*(i/7)+whites[i%7],false);
    for(int i=0;i<21;i++) if(i%7!=2&&i%7!=6) piano(69+i*51,31,76,49+12*(i/7)+whites[i%7],true);
}
}
