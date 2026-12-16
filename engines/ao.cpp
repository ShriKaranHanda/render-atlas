// Five AO estimates share one camera, depth buffer, world radius and light rig.
// The HBAO+ style panel is an independent normal-weighted multi-direction sampler.
#include "trace.hpp"
#include <array>
constexpr int K=5;
using Factors=array<float,K>;
struct Surface{V p,n; float depth; int m; float sun;};
vector<Surface> frame;
vector<Factors> masks;
int W,H,spp;
float px;
V across,up,front;
const float radius=.36f;
float sat(float x){return clamp(x,0.f,1.f);}
template<typename F> void parallel(F run){
    atomic<int> line{0};vector<thread> threads;
    for(int i=0;i<8;i++)threads.emplace_back([&](){
        for(int j;(j=line++)<H;)for(int x=0;x<W;x++){
            int k=j*W+x;state=(k+1u)*153196873u;run(x,j,k);
        }
    });
    for(auto& t:threads)t.join();
}
void primary(int x,int y,int k){
    V v=unit(front+across*((x+.5f-W*.5f)*px)+up*((H*.5f-y-.5f)*px));
    Hit h;if(!trace(Ray(eye,v),0,h))return;
    auto &o=tris[h.id];
    V n=unit(o.na*(1-h.u-h.v)+o.nb*h.u+o.nc*h.v);
    if(dot(n,v)>0)n=n*(-1);
    V p=eye+v*h.t;
    int s=max(3,spp/3); float direct=0;
    for(int a=0;a<s;a++){
        auto d=unit(sun+disk(sun,.24f));
        Hit tmp;
        if(dot(n,d)>0&&!trace(Ray(p+n*.00034f,d),0,tmp,true))direct+=dot(n,d)/s;
    }
    frame[k]={p,n,dot(p-eye,front),o.m,direct};
}
// Keep the projected sample positions at a row of points near the radio.
// This lets the explanation replay the renderer's actual depth lookups.
struct Example {
    struct Sample { int x,y; bool blocked; };
    vector<Sample> taps[4]; // SSAO, shared horizons, plus variant, ray endpoints
    void mark(int i,int x,int y,bool hit){taps[i].push_back({x,y,hit});}
};
pair<int,int> project(V v){
    float d=dot(v,front)*px;
    return {int(W*.5f+dot(v,across)/d),int(H*.5f-dot(v,up)/d)};
}
void estimate(int x,int y,int k,Example *record=nullptr){
    auto [p,n,z,m,light]=frame[k];if(!z)return;
    Factors ao{};
    V v=unit(eye-p);
    float worldPixel=z*px;
    const int N=16;
    // Normal-oriented hemisphere depth comparisons.
    for(int j=0;j<N;j++){
        auto dir=disk(n,.999f);
        dir=dir+n*sqrtf(max(0.f,1-dot(dir,dir)));
        V q=p-eye+dir*(radius*(.07f+.93f*(j+rnd())/N));
        float d=dot(q,front);
        int sx=int(W*.5f+dot(q,across)/(d*px)),sy=int(H*.5f-dot(q,up)/(d*px));
        if(sx<0||sx>=W||sy<0||sy>=H)continue;
        float dz=frame[sy*W+sx].depth;
        float weight=dz<d-.002f?sat(2-fabsf(dz-z)/radius):0;
        ao[0]+=weight/N;
        if(record)record->mark(0,sx,sy,weight>0);
    }
    // A half-slice runs from the view vector toward one side of the screen.
    // Uniform solid angle for HBAO, cosine-weighted visibility for GTAO.
    const int dirs=12,steps=8;
    float offset=rnd(),vis=0;
    for(int j=0;j<dirs;j++){
        float phi=2*pi*(offset+j)/dirs,dx=cosf(phi),dy=sinf(phi);
        V e=across*dx-up*dy; e=unit(e-v*dot(e,v));
        float alpha=atan2f(dot(n,e),max(.0001f,dot(n,v)));
        float tangent=pi*.5f+alpha,lowest=cosf(tangent),high=lowest;
        float bias=.00125f, jitter=rnd();
        for(int a=0;a<steps;a++){
            float r=(a+jitter)/steps;
            float u=1.25f+r*r*radius/worldPixel;
            int sx=x+lroundf(dx*u),sy=y+lroundf(dy*u);
            if(sx<0||sx>=W||sy<0||sy>=H)break;
            V delta=frame[sy*W+sx].p-p-n*bias;
            float d2=dot(delta,delta);
            if(d2>radius*radius||d2<1e-10f){
                if(record)record->mark(1,sx,sy,false);
                continue;
            }
            float w=sat(1-d2/(radius*radius));
            float elevated=lowest+w*(dot(v,delta)/sqrtf(d2)-lowest);
            if(record)record->mark(1,sx,sy,elevated>high);
            high=max(high,elevated);
        }
        ao[1]+=(high-lowest)/dirs;
        float h=acosf(clamp(high,-1.f,1.f));
        float projection=hypotf(dot(n,e),dot(n,v));
        auto integral=[&](float a){return .5f*a*sinf(alpha)-.25f*cosf(2*a-alpha);};
        vis+=2*projection*(integral(h)-integral(0.f))/dirs;
    }
    ao[2]=sat(1-vis);
    // Independent HBAO+ style approximation. Interleaved full-resolution
    // directions, four distance steps, normal-facing and distance weights.
    for(int j=0;j<8;j++){
        float phi=pi*.25f*(j+((x%4)+4*(y%4))/16.f),dx=cosf(phi),dy=sinf(phi);
        for(int d=0;d<4;d++){
            float u=1+(d+rnd())*.25f*radius/worldPixel;
            int sx=x+lroundf(dx*u),sy=y+lroundf(dy*u);
            if(sx<0||sx>=W||sy<0||sy>=H)continue;
            V delta=frame[sy*W+sx].p-p;
            float len=sqrtf(dot(delta,delta));
            if(len<1e-5f)continue;
            float weight=sat((dot(delta,n)/len-.045f)/.955f)*sat(1-len*len/(radius*radius));
            ao[3]+=weight/16;
            if(record)record->mark(2,sx,sy,weight>0);
        }
    }
    for(int j=0;j<spp;j++){
        V d=disk(n,.9999f);d=d+n*sqrtf(max(0.f,1-dot(d,d)));
        Hit tmp;tmp.t=radius;
        bool hit=trace(Ray(p+n*.00038f,d),0,tmp);
        if(hit)ao[4]+=(1-tmp.t*tmp.t/(radius*radius))/spp;
        if(record){
            auto [sx,sy]=project(p-eye+d*tmp.t);
            record->mark(3,sx,sy,hit);
        }
    }
    if(!record)masks[k]=ao;
}
void filter(){
    auto raw=masks;auto previous=frame;
    parallel([&](int x,int y,int k){
        Factors sum{}; float ws=0;
        auto &g=previous[k];float avg=0;
        for(int j=max(0,y-3);j<=min(H-1,y+3);j++)
        for(int i=max(0,x-3);i<=min(W-1,x+3);i++){
            int l=j*W+i;
            auto &h=previous[l];
            if(g.m!=h.m||dot(g.n,h.n)<.81f)continue;
            float dz=dot(g.p-h.p,g.n);
            float w=expf(-.145f*((j-y)*(j-y)+(i-x)*(i-x))-dz*dz*200000);
            ws+=w;avg+=w*h.sun;for(int a=0;a<K;a++)sum[a]+=w*raw[l][a];
        }
        if(ws>0)frame[k].sun=avg/ws; if(ws>0)for(int a=0;a<K;a++)masks[k][a]=sum[a]/ws;
    });
}
unsigned char display(float v){
    v=v/(1+.26f*v);
    return (unsigned char)lroundf(255*powf(sat(v),1/2.2f));
}
void save(int a,string name){
    ofstream color(".work/desk-"+name+".ppm",ios::binary),mask(".work/ao-"+name+".pgm",ios::binary);
    color<<"P6\n"<<W<<" "<<H<<"\n255\n";mask<<"P5\n"<<W<<" "<<H<<"\n255\n";
    for(int k=0;k<W*H;k++){
        auto [p,n,z,m,s]=frame[k];
        float ao=a<0?0:sat(masks[k][a]);
        float fill=powf(1-ao,1.45f);
        V albedo=mats[m].color;
        if(m==0){
            float g=p.z*313+3*sin(p.x*6+p.z*9)+sin(180*p.z+3*p.x)+.22f*sin(917*p.z+p.x);
            albedo=albedo*(1+.027f*sin(g)+.02f*cosf(g*.286f));
        }
        V base=V{.78,.845,.94}*(.85f+.24f*n.y-.05f*n.x);
        V lum=base*fill+power*(.53f*s);
        V h=unit(unit(eye-p)+sun);
        float spec=powf(sat(dot(h,n)),m==2?54:25)*s*.2f;
        V rgb=albedo*lum+power*spec;
        color.put(display(rgb.x));color.put(display(rgb.y));color.put(display(rgb.z));
        mask.put((unsigned char)lroundf(255*(1-ao)));
    }
}
int loss(float ao){return lroundf(100*(1-powf(1-sat(ao),1.45f)));}
void reLight(){
    // All backends provide visibility. Keep camera, albedo, direct light, AO
    // response and display curve identical when inspecting the different masks.
    filter();
    const char* methods[]={"blender","three-ssao","three-gtao"};
    for(int i=0;i<3;i++){
        ifstream f(string(".work/")+methods[i]+".pgm",ios::binary);
        string type;int w,h,top;
        if(!(f>>type>>w>>h>>top)||type!="P5"||w!=W||h!=H||top!=255)
            throw runtime_error(string("Missing or incorrectly sized AO map: ")+methods[i]);
        f.get();
        for(auto &m:masks){
            int value=f.get();
            if(value<0)throw runtime_error("Truncated AO map");
            m[i]=1.f-value/255.f;
        }
        save(i,methods[i]);
    }
    ofstream file(".work/engine-loss.ppm",ios::binary);
    file<<"P6\n"<<W<<" "<<H<<"\n255\n";
    for(auto &m:masks)for(int i=0;i<3;i++)file.put(loss(m[i]));
}
void saveLesson(){
    ofstream depth(".work/desk-depth.pgm",ios::binary);
    depth<<"P5\n"<<W<<" "<<H<<"\n255\n";
    for(auto &s:frame)depth.put((unsigned char)lroundf(255*sat((5.65f-s.depth)/2.7f)));
    // Loss in the ambient term alone, before adding the key light or tone mapping.
    // Each RGB channel stores a percentage, preserved losslessly in the browser.
    ofstream packed(".work/desk-loss.ppm",ios::binary);
    packed<<"P6\n"<<W<<" "<<H*2<<"\n255\n";
    for(int j=0;j<2;++j)for(auto &ao:masks)for(int i=0;i<3;++i){
        int id=3*j+i;
        packed.put(id<K?loss(ao[id]):0);
    }
    ofstream file(".work/radio.js");
    file<<"// Recorded by engines/ao.cpp. Positions are pixels in the full frame.\n"
        <<"Atlas.radio={width:"<<W<<",height:"<<H<<",steps:[\n";
    for(int i=0;i<=100;i++){
        // Start just in front of the left front foot and move toward the camera.
        auto [x,y]=project(V{.50,0,-.317f+i*.0047f}-eye);
        int k=y*W+x;
        if(frame[k].m!=0)cerr<<"Picked object "<<frame[k].m<<" at step "<<i<<"\n";
        state=(k+1u)*153196873u;
        Example eg;estimate(x,y,k,&eg);
        file<<"{x:"<<x<<",y:"<<y<<",loss:[";
        for(float m:masks[k])file<<loss(m)<<",";
        file<<"],taps:[";
        for(auto &set:eg.taps){
            file<<"[";
            for(auto &s:set)file<<s.x<<","<<s.y<<","<<int(s.blocked)<<",";
            file<<"],";
        }
        file<<"]},\n";
    }
    file<<"]};\n";
}
int main(int argc,char** argv){
    loadScene(".work/desk");
    W=argc>1?atoi(argv[1]):1536; H=W*9/16;spp=argc>2?atoi(argv[2]):48;
    front=unit(aim-eye);across=unit(cross(front,{0,1,0}));up=cross(across,front);
    px=2*tanf(fov*pi/360)/H;
    frame.resize(W*H);masks.resize(W*H);
    parallel(primary);cerr<<"Depth and lighting ready\n";
    if(argc>3&&string(argv[3])=="--external"){reLight();return 0;}
    parallel([](int x,int y,int k){estimate(x,y,k);});filter();saveLesson();save(-1,"off");
    const char* names[]={"ssao","hbao","gtao","plus","rtao"};
    for(int a=0;a<K;a++)save(a,names[a]);
}
