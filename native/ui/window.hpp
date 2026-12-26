#pragma once
#include "panel.hpp"
#include <memory>
namespace fuub::ui {
struct Window {
    Panel panel;
    int width=W,height=H;
    double cache[Controls::count]{};
    int cc=-1;
    bool dirty=true,active=true;
    explicit Window(Bindings bindings):panel(std::move(bindings)){}
    virtual ~Window(){panel.release();if(panel.io.arm)panel.io.arm(0);}
    bool typing(int code,bool pressed){
        if(!panel.typing(code,pressed))return false;
        dirty=true;
        return true;
    }
    virtual void resize(int w,int h)=0;
    virtual void pump()=0;
    virtual int run()=0;
    bool refresh(){
        if(panel.io.learnStatus&&cc!=panel.io.learnStatus(panel.target+1)){
            cc=panel.io.learnStatus(panel.target+1);dirty=true;
        }
        for(int i=0;i<Controls::count;i++){
            double v=panel.io.read(i);
            if(v!=cache[i]){cache[i]=v;dirty=true;}
        }
        if(!dirty) return false;
        panel.paint();dirty=false;
        return true;
    }
    void input(int event,int x=0,int y=0){
        x=x*W/std::max(1,width);
        y=y*H/std::max(1,height);
        if(event==0)panel.down(x,y);
        if(event==1&&panel.move) panel.move(x,y);
        if(event==2)panel.up();
        if(event==3)panel.panic();
        if(event==4)panel.release();
        dirty=true;
    }
};
std::unique_ptr<Window> openWindow(void* parent,Bindings bindings);
}
