// Isolated phase quantization experiment. Never linked into the plugin.
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <chrono>
#include <vector>
int main(){
    constexpr double tau=6.283185307179586, step=440./44100;
    constexpr uint32_t scale=1u<<24;
    std::vector<double> reference(44100), trial(44100);
    for(double feedback:{0.,.9}){
        for(int fixed:{0,1}){
            auto& out=fixed?trial:reference;
            const auto start=std::chrono::steady_clock::now();
            for(int n=0;n<50;++n){
                double phase=0,previous=0;
                uint32_t bits=0;
                for(auto& x:out){
                    x=previous=std::sin(tau*((fixed?double(bits)/scale:phase)+feedback*previous));
                    if(fixed) bits=(bits+uint32_t(step*scale+.5))&(scale-1);
                    else{phase+=step;if(phase>=1) phase-=1;}
                }
            }
            printf("feedback %.1f fixed %d %.3f ms/s\n",feedback,fixed,
                std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-start).count()/50);
        }
        double error=0;
        for(size_t i=0;i<trial.size();++i) error+=std::pow(reference[i]-trial[i],2);
        printf("phase-only RMS error %.6g\n",std::sqrt(error/trial.size()));
    }
}
