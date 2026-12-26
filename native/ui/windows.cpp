#ifndef NOMINMAX
#define NOMINMAX
#endif
#include "window.hpp"
#include <windows.h>
#include <windowsx.h>
namespace fuub::ui {
struct WinPanel final : Window {
    HWND handle{};
    WNDPROC previous{};
    bool standalone;
    explicit WinPanel(void* parent,Bindings b):Window(std::move(b)),standalone(!parent){
        DWORD style=parent?WS_CHILD:WS_OVERLAPPEDWINDOW;
        RECT size{0,0,W,H};
        AdjustWindowRect(&size,style,FALSE);
        handle=CreateWindowExW(0,L"STATIC",L"FYUB DX-1",style,
            parent?0:CW_USEDEFAULT,parent?0:CW_USEDEFAULT,size.right-size.left,size.bottom-size.top,
            static_cast<HWND>(parent),nullptr,GetModuleHandleW(nullptr),nullptr);
        if(!handle)return;
        SetWindowLongPtrW(handle,GWLP_USERDATA,reinterpret_cast<LONG_PTR>(this));
        previous=reinterpret_cast<WNDPROC>(SetWindowLongPtrW(handle,GWLP_WNDPROC,reinterpret_cast<LONG_PTR>(dispatch)));
        SetTimer(handle,1,25,nullptr);
        ShowWindow(handle,SW_SHOW);
    }
    ~WinPanel() override { if(handle)DestroyWindow(handle); }
    static LRESULT CALLBACK dispatch(HWND hwnd,UINT msg,WPARAM wp,LPARAM lp){
        auto self=reinterpret_cast<WinPanel*>(GetWindowLongPtrW(hwnd,GWLP_USERDATA));
        if(!self)return DefWindowProcW(hwnd,msg,wp,lp);
        switch(msg){
            case WM_NCHITTEST:
                // STATIC defaults to HTTRANSPARENT. Let Windows keep the native
                // caption and resize borders around the standalone client.
                return self->standalone?DefWindowProcW(hwnd,msg,wp,lp):HTCLIENT;
            case WM_TIMER: self->pump();return 0;
            case WM_ERASEBKGND:return 1;
            case WM_PRINTCLIENT:case WM_PAINT:{
                PAINTSTRUCT paint;
                HDC dc=msg==WM_PAINT?BeginPaint(hwnd,&paint):reinterpret_cast<HDC>(wp);
                self->refresh();
                BITMAPINFO bmp{};
                bmp.bmiHeader.biSize=sizeof(BITMAPINFOHEADER);
                bmp.bmiHeader.biWidth=W;bmp.bmiHeader.biHeight=-H;
                bmp.bmiHeader.biPlanes=1;bmp.bmiHeader.biBitCount=32;
                SetStretchBltMode(dc,HALFTONE);
                StretchDIBits(dc,0,0,self->width,self->height,0,0,W,H,self->panel.data.data(),&bmp,DIB_RGB_COLORS,SRCCOPY);
                if(msg==WM_PAINT)EndPaint(hwnd,&paint);
                return 0;
            }
            case WM_SIZE:
                self->width=LOWORD(lp);self->height=HIWORD(lp);self->dirty=true;return 0;
            case WM_LBUTTONDOWN:
                SetCapture(hwnd);self->input(0,GET_X_LPARAM(lp),GET_Y_LPARAM(lp));return 0;
            case WM_MOUSEMOVE:
                if(wp&MK_LBUTTON)self->input(1,GET_X_LPARAM(lp),GET_Y_LPARAM(lp));
                return 0;
            case WM_LBUTTONUP:ReleaseCapture();self->input(2);return 0;
            case WM_CAPTURECHANGED:self->input(2);return 0;
            case WM_KILLFOCUS:self->input(4);break;
            case WM_KEYDOWN:
                if(wp==VK_ESCAPE){self->input(3);return 0;}
                if(GetKeyState(VK_CONTROL)<0)break;
                if(self->typing(int(wp),true))return 0;
                break;
            case WM_KEYUP:if(self->typing(int(wp),false))return 0;break;
            case WM_CLOSE:DestroyWindow(hwnd);return 0;
            case WM_NCDESTROY:
                KillTimer(hwnd,1);self->handle=nullptr;
                if(self->standalone)PostQuitMessage(0);
                break;
        }
        return CallWindowProcW(self->previous,hwnd,msg,wp,lp);
    }
    void pump() override {if(handle&&refresh())InvalidateRect(handle,nullptr,FALSE);}
    void resize(int w,int h) override {if(handle)MoveWindow(handle,0,0,w,h,TRUE);}
    int run() override{
        MSG msg{};
        while(GetMessageW(&msg,nullptr,0,0)>0){TranslateMessage(&msg);DispatchMessageW(&msg);}
        return 0;
    }
};
std::unique_ptr<Window> openWindow(void* parent,Bindings b){
    auto w=std::make_unique<WinPanel>(parent,std::move(b));
    if(!w->handle)return {};
    return w;
}
}
