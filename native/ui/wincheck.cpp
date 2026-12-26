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
        RECT client{};
        GetClientRect(hwnd,&client);
        LPARAM p=MAKELPARAM(MulDiv(x,client.right,W),MulDiv(y,client.bottom,H));
        SendMessageW(hwnd,WM_LBUTTONDOWN,MK_LBUTTON,p);
        SendMessageW(hwnd,WM_LBUTTONUP,0,p);
    };
    // A hosted desktop can constrain the initial client area. Exercise
    // both the supplied size and a smaller window using actual client pixels.
    RECT initial{};
    if(!GetWindowRect(hwnd,&initial))return 9;
    for(int pass=0;pass<2;pass++){
        if(pass)window->resize(860,550);
        RECT client{};
        if(!GetClientRect(hwnd,&client)||client.right<=0||client.bottom<=0)return 10;
        std::cout<<"Win32 client "<<client.right<<" x "<<client.bottom<<std::endl;
        click(462,110);
        if(window->panel.get(6)==5||window->panel.get(72)==22+pass)return 13;
        click(968,40);
        click(225,110);click(400,179);
        if(window->panel.get(72)!=23+pass||window->panel.get(6)!=5){
            std::cerr<<"Engine A "<<window->panel.get(6)<<" B "<<window->panel.get(72)<<std::endl;
            return 3;
        }
    }
    MoveWindow(hwnd,initial.left,initial.top,initial.right-initial.left,initial.bottom-initial.top,TRUE);
    click(358,179);
    if(window->panel.get(72)!=23||window->panel.get(6)!=5)return 11;
    for(char key:std::string("AADG"))SendMessageW(hwnd,WM_KEYDOWN,key,0);
    if(notes!=3)return 4;
    RECT client{};
    if(!GetClientRect(hwnd,&client))return 12;
    const int width=client.right,height=client.bottom;
    BITMAPINFO info{};
    auto& header=info.bmiHeader;
    header.biSize=sizeof(header);header.biWidth=width;header.biHeight=-height;
    header.biPlanes=1;header.biBitCount=32;header.biSizeImage=width*height*4;
    HDC dc=CreateCompatibleDC(nullptr);
    void* data=nullptr;
    auto bmp=CreateDIBSection(dc,&info,DIB_RGB_COLORS,&data,nullptr,0);
    if(!dc||!bmp||!data)return 5;
    auto old=SelectObject(dc,bmp);
    SendMessageW(hwnd,WM_PRINTCLIENT,reinterpret_cast<WPARAM>(dc),PRF_CLIENT);
    GdiFlush();
    int mint=0,orange=0;
    for(int i=0;i<width*height;i++){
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
