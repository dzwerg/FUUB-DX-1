#include "window.hpp"
#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <poll.h>
#include <cstdlib>
namespace fuub::ui {
struct XWindow final : Window {
    Display* display=nullptr;
    ::Window child=0;
    Atom closeMessage{};
    XImage* image=nullptr;
    XWindow(void* parent,Bindings b):Window(std::move(b)){
        display=XOpenDisplay(nullptr);
        if(!display)return;
        auto container=parent?reinterpret_cast<uintptr_t>(parent):DefaultRootWindow(display);
        child=XCreateSimpleWindow(display,container,0,0,W,H,0,0,0);
        XSelectInput(display,child,ExposureMask|ButtonPressMask|ButtonReleaseMask|
            Button1MotionMask|StructureNotifyMask|FocusChangeMask|KeyPressMask|KeyReleaseMask);
        XStoreName(display,child,"FYUB DX-1");
        if(!parent){
            closeMessage=XInternAtom(display,"WM_DELETE_WINDOW",False);
            XSetWMProtocols(display,child,&closeMessage,1);
            XSizeHints hints{};
            hints.flags=PMinSize|PAspect;
            hints.min_width=798;hints.min_height=497;
            hints.min_aspect.x=hints.max_aspect.x=W;
            hints.min_aspect.y=hints.max_aspect.y=H;
            XSetWMNormalHints(display,child,&hints);
        }
        XMapWindow(display,child);
        XFlush(display);
    }
    ~XWindow() override {
        if(image)XDestroyImage(image);
        if(child)XDestroyWindow(display,child);
        if(display)XCloseDisplay(display);
    }
    void resize(int w,int h) override {
        if(child) XResizeWindow(display,child,w,h);
    }
    void pump() override {
        while(display&&XPending(display)){
            XEvent e;XNextEvent(display,&e);
            switch(e.type){
                case ClientMessage: if(Atom(e.xclient.data.l[0])==closeMessage)active=false;break;
                case DestroyNotify: child=0;active=false;return;
                case Expose: dirty=true;break;
                case ConfigureNotify:
                    width=e.xconfigure.width;height=e.xconfigure.height;dirty=true;break;
                case FocusOut: input(4);break;
                case KeyPress:case KeyRelease:{
                    bool pressed=e.type==KeyPress;
                    if(!pressed&&XPending(display)){
                        XEvent next;
                        XPeekEvent(display,&next);
                        if(next.type==KeyPress&&next.xkey.time==e.xkey.time&&
                           next.xkey.keycode==e.xkey.keycode)break;
                    }
                    if(pressed&&(e.xkey.state&(ControlMask|Mod1Mask|Mod4Mask)))break;
                    KeySym sym=XLookupKeysym(&e.xkey,0);
                    if(sym==XK_Escape&&pressed)input(3);
                    if(sym>=XK_a&&sym<=XK_z)typing('A'+int(sym-XK_a),pressed);
                    break;
                }
                case ButtonPress: if(e.xbutton.button==1) input(0,e.xbutton.x,e.xbutton.y);break;
                case MotionNotify: input(1,e.xmotion.x,e.xmotion.y);break;
                case ButtonRelease: input(2);break;
            }
        }
        if(!child||!refresh())return;
        int screen=DefaultScreen(display);
        if(image&&(image->width!=width||image->height!=height)){XDestroyImage(image);image=nullptr;}
        if(!image){
            image=XCreateImage(display,DefaultVisual(display,screen),DefaultDepth(display,screen),
                ZPixmap,0,nullptr,width,height,32,0);
            if(!image)return;
            image->data=static_cast<char*>(calloc(height,image->bytes_per_line));
        }
        if(!image->data)return;
        for(int y=0;y<height;y++)for(int x=0;x<width;x++)
            XPutPixel(image,x,y,panel.data[(y*H/height)*W+x*W/width]);
        XPutImage(display,child,DefaultGC(display,screen),image,0,0,0,0,width,height);
        XFlush(display);
    }
    int run() override{
        pollfd fd{ConnectionNumber(display),POLLIN,0};
        while(active){pump();poll(&fd,1,25);}
        return 0;
    }
};
std::unique_ptr<Window> openWindow(void* parent,Bindings b){
    auto w=std::make_unique<XWindow>(parent,std::move(b));
    if(!w->child)return {};
    return w;
}
}
