#ifndef NOMINMAX
#define NOMINMAX
#endif
#include "window.hpp"
#include <windows.h>
#include <fstream>
#include <iostream>

int main(int argc,char** argv){
    using namespace fuub;
    using namespace fuub::ui;
    Controls controls;
    double values[Controls::count];
    for(int i=0;i<Controls::count;i++)values[i]=controls.params[i].normalized(controls.params[i].initial);
    int notes=0;
    auto window=openWindow(nullptr,{controls.params,[&](int i){return values[i];},
        [&](int i,double n){values[i]=n;},[](int,bool){},
        [&](int,bool on){notes+=on?1:-1;},[&]{notes=0;},[](int,bool,auto&){return false;}});
    if(!window)return 1;
    HWND hwnd=GetActiveWindow();
    if(!hwnd||GetWindowLongPtrW(hwnd,GWLP_USERDATA)!=reinterpret_cast<LONG_PTR>(window.get())){
        // A hosted runner need not grant foreground activation.
        hwnd=FindWindowExW(nullptr,nullptr,L"STATIC",L"FYUB DX-1");
        DWORD pid=0;
        GetWindowThreadProcessId(hwnd,&pid);
        if(!hwnd||pid!=GetCurrentProcessId())return 2;
    }
    auto click=[&](int x,int y){
        window->pump();
        LPARAM p=MAKELPARAM(x,y);
        SendMessageW(hwnd,WM_LBUTTONDOWN,MK_LBUTTON,p);
        SendMessageW(hwnd,WM_LBUTTONUP,0,p);
    };
    click(225,110);click(400,179);
    if(window->panel.get(72)!=23||window->panel.get(6)!=5)return 3;
    for(char key:std::string("AADG"))SendMessageW(hwnd,WM_KEYDOWN,key,0);
    if(notes!=3)return 4;
    BITMAPINFO info{};
    auto& header=info.bmiHeader;
    header.biSize=sizeof(header);header.biWidth=W;header.biHeight=-H;
    header.biPlanes=1;header.biBitCount=32;header.biSizeImage=W*H*4;
    HDC dc=CreateCompatibleDC(nullptr);
    void* data=nullptr;
    auto bmp=CreateDIBSection(dc,&info,DIB_RGB_COLORS,&data,nullptr,0);
    if(!dc||!bmp||!data)return 5;
    auto old=SelectObject(dc,bmp);
    SendMessageW(hwnd,WM_PRINTCLIENT,reinterpret_cast<WPARAM>(dc),PRF_CLIENT);
    GdiFlush();
    int mint=0,orange=0;
    for(int i=0;i<W*H;i++){
        auto rgb=static_cast<Color*>(data)[i]&0xffffff;
        mint+=rgb==ice;orange+=rgb==amber;
    }
    if(mint<100||orange<100)return 6;
    if(argc==2){
        BITMAPFILEHEADER file{};
        file.bfType=0x4d42;file.bfOffBits=sizeof(file)+sizeof(header);
        file.bfSize=file.bfOffBits+header.biSizeImage;
        std::ofstream out(argv[1],std::ios::binary);
        out.write(reinterpret_cast<char*>(&file),sizeof(file));
        out.write(reinterpret_cast<char*>(&header),sizeof(header));
        out.write(reinterpret_cast<char*>(data),header.biSizeImage);
        if(!out.flush())return 7;
    }
    SelectObject(dc,old);DeleteObject(bmp);DeleteDC(dc);
    SendMessageW(hwnd,WM_KILLFOCUS,0,0);
    if(notes)return 8;
    std::cout<<"PASS Win32 GDI capture, algorithm, chord and focus release\n";
}
