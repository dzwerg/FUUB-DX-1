#pragma once
#include "../controls.hpp"
#include <filesystem>
#include <fstream>
#include <iomanip>
#include <cstdlib>
#include <chrono>

namespace fuub::ui {
using Snapshot = std::array<double,Controls::count>;
using Parameters = std::array<Control,Controls::count>;

inline std::filesystem::path userBank(){
#ifdef _WIN32
    auto home=_wgetenv(L"USERPROFILE");
#else
    auto home=std::getenv("HOME");
#endif
    if(!home||!*home)return {};
    return std::filesystem::path(home)/"FYUB DX-1";
}

// Disk values are plain FUUB1 parameters. Keep normalized UI values separate.
struct Bank {
    std::filesystem::path root;
    const Parameters& params;
    bool access(int slot,bool save,Snapshot& values) const {
        if(root.empty()||slot<1||slot>16)return false;
        auto file=root/("Slot-"+std::to_string(slot)+".fuub");
        if(save){
            std::error_code error;
            std::filesystem::create_directories(root,error);
            if(error)return false;
            auto temp=file;
            temp+=".tmp-"+std::to_string(std::chrono::steady_clock::now().time_since_epoch().count());
            if(!std::filesystem::create_directory(temp,error))return false;
            struct Cleanup {
                std::filesystem::path dir;
                ~Cleanup(){
                    std::error_code ec;
                    std::filesystem::remove(dir/"patch",ec);
                    std::filesystem::remove(dir,ec);
                }
            } cleanup{temp};
            temp/="patch";
            std::ofstream out(temp);
            out<<"FUUB1\n"<<std::setprecision(17);
            for(size_t i=0;i<values.size();i++){
                if(!(values[i]>=0&&values[i]<=1))return false;
                out<<params[i].plain(values[i])<<'\n';
            }
            out.close();
            if(!out)return false;
            std::filesystem::rename(temp,file,error);
            return !error;
        }
        std::ifstream in(file);
        std::string tag;
        if(!(in>>tag)||tag!="FUUB1")return false;
        Snapshot next{};
        for(size_t i=0;i<next.size();i++){
            auto& p=params[i];
            double v;
            if(!(in>>v)||!std::isfinite(v)||v<p.min||v>p.max||(p.steps&&v!=std::round(v)))return false;
            next[i]=p.normalized(v);
        }
        if(in>>tag||!in.eof())return false;
        values=next;
        return true;
    }
};
}
