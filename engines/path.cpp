// A small CPU path tracer. No rendering libraries. Compile with clang++ -std=c++17 -O3.
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <thread>
#include <vector>
using namespace std;
constexpr float pi=3.14159265f;
struct V {
    float x=0,y=0,z=0;
    V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
    V operator*(float b)const{return {x*b,y*b,z*b};}
    float at(int a)const{return a==0?x:a==1?y:z;}
};
istream& operator>>(istream& f,V& a){return f>>a.x>>a.y>>a.z;}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
V unit(V a){return a*(1/sqrtf(max(dot(a,a),1e-24f)));}
V lo(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V hi(V a,V b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct Mat{V color; float metal,rough;};
struct Tri{V a,b,c,na,nb,nc,center; int m;};
struct Ray{V p,d,inv; Ray(V o,V v):p(o),d(v),inv{1/v.x,1/v.y,1/v.z}{}};
struct Node{
    V low={1e9,1e9,1e9}, high={-1e9,-1e9,-1e9};
    int beg=0,end=0,l=-1,r=-1,axis=0;
    float area()const{
        V d=high-low;
        return max(0.f,d.x*d.y+d.y*d.z+d.z*d.x);
    }
    bool hit(const Ray& ray,float t)const{
        V a=(low-ray.p)*ray.inv,b=(high-ray.p)*ray.inv;
        V p=lo(a,b),q=hi(a,b);
        return max(max(p.x,p.y),max(.0001f,p.z))<=min(min(t,q.z),min(q.x,q.y));
    }
};
vector<Tri> tris;
vector<Mat> mats;
vector<Node> nodes;
V eye,aim,sun,power,sky;
float fov,soft=.021f;
int bounces=5;
int build(int i,int j){
    int id=nodes.size();
    Node n; n.beg=i; n.end=j;
    V l=n.low,h=n.high;
    for(int k=i;k<j;k++){
        auto& t=tris[k]; l=lo(l,t.center); h=hi(h,t.center);
        n.low=lo(n.low,lo(t.a,lo(t.b,t.c)));
        n.high=hi(n.high,hi(t.a,hi(t.b,t.c)));
    }
    nodes.push_back(n);
    if(j-i>5){
        V d=h-l;
        // Bin triangle centroids. Prefer cuts with low total surface area,
        // so the walls do not inflate the bounds of the smaller sculptures.
        const int count=12;
        float best=1e30f,cut=0;
        int axis=0;
        for(int a=0;a<3;++a){
            if(d.at(a)<1e-7f)continue;
            Node bins[count];
            const float step=count/d.at(a);
            for(int k=i;k<j;k++){
                const Tri& tri=tris[k];
                Node& b=bins[clamp(int((tri.center.at(a)-l.at(a))*step),0,count-1)];
                b.end++;
                b.low=lo(b.low,lo(tri.a,lo(tri.b,tri.c)));
                b.high=hi(b.high,hi(tri.a,hi(tri.b,tri.c)));
            }
            Node left,right;
            float cost[count]={};
            auto extend=[](Node& c,const Node& b){
                c.low=lo(c.low,b.low);c.high=hi(c.high,b.high);c.end+=b.end;
                return c.end?c.area()*c.end:0.f;
            };
            for(int b=0;b<count-1;++b)cost[b]=extend(left,bins[b]);
            for(int b=count-1;b>0;--b){
                float value=cost[b-1]+extend(right,bins[b]);
                if(value<best&&cost[b-1]>0&&right.end){
                    best=value;axis=a;cut=l.at(a)+b/step;
                }
            }
        }
        n.axis=axis;
        int k=int(partition(tris.begin()+i,tris.begin()+j,[axis,cut](const Tri& u){
            return u.center.at(axis)<cut;
        })-tris.begin());
        if(k==i||k==j)k=(i+j)/2;
        n.l=build(i,k); n.r=build(k,j);
        nodes[id]=n;
    }
    return id;
}
struct Hit{float t=1e8f,u,v; int id=-1;};
bool trace(const Ray& ray,int id,Hit& hit,bool any=false){
    auto& n=nodes[id];
    if(!n.hit(ray,hit.t))return false;
    if(n.l>=0){
        bool forward=ray.d.at(n.axis)>=0;
        bool a=trace(ray,forward?n.l:n.r,hit,any);
        if(a&&any)return true;
        return trace(ray,forward?n.r:n.l,hit,any)||a;
    }
    bool found=false;
    for(int i=n.beg;i<n.end;i++){
        auto& tri=tris[i]; V b=tri.b-tri.a,c=tri.c-tri.a,p=cross(ray.d,c);
        float det=dot(b,p);
        if(fabsf(det)<1e-10f)continue;
        float inv=1/det;
        V s=ray.p-tri.a;
        float u=dot(s,p)*inv; if(u<0||u>1)continue;
        V q=cross(s,b);
        float v=dot(ray.d,q)*inv;if(v<0||u+v>1)continue;
        float t=dot(c,q)*inv;
        if(t>.0001f&&t<hit.t){
            if(any)return true;
            hit={t,u,v,i};found=true;
        }
    }
    return found;
}
thread_local unsigned state;
float rnd(){state^=state<<13;state^=state>>17;state^=state<<5;return (state>>8)*5.96046448e-8f;}
V disk(V n,float radius){
    float r=sqrtf(rnd())*radius, a=2*pi*rnd();
    V l=unit(cross(n,fabsf(n.y)<.9f?V{0,1,0}:V{1,0,0}));
    return l*(r*cosf(a))+cross(n,l)*(r*sinf(a));
}
struct Guide{V n; int mat=-1; float depth=0;};
V radiance(Ray ray,Guide& g){
    V through{1,1,1},sum{};
    int diffuse=0;
    for(int depth=0;depth<10;depth++){
        Hit h;
        if(!trace(ray,0,h))return sum+through*sky;
        if(diffuse>bounces)break;
        auto& t=tris[h.id]; Mat m=mats[t.m];
        V n=unit(t.na*(1-h.u-h.v)+t.nb*h.u+t.nc*h.v);
        if(dot(n,ray.d)>0)n=n*(-1);
        if(!depth)g={n,t.m,h.t};
        V p=ray.p+ray.d*h.t+n*.00025f;
        through=through*m.color;
        if(m.metal){
            V mirror=ray.d-n*(2*dot(ray.d,n));
            V v=unit(mirror+disk(mirror,m.rough*m.rough*1.8f));
            if(dot(v,n)<0)v=mirror;
            ray=Ray(p,v);
        }else{
            Hit sh;
            V l=unit(sun+disk(sun,soft));
            float w=dot(n,l);
            if(w>0&&!trace(Ray(p,l),0,sh,true))sum=sum+through*power*(w/pi);
            V v=disk(n,1);
            ray=Ray(p,v+n*sqrtf(max(0.f,1-dot(v,v))));
            diffuse++;
        }
    }
    return sum;
}
int main(int argc,char** argv){
    if(argc!=4&&argc!=5){cerr<<"Usage: trace <mode> <width> <samples> [height]\n";return 1;}
    string mode=argv[1]; int W=atoi(argv[2]),H=argc==5?atoi(argv[4]):W*9/16,S=atoi(argv[3]);
    if(W<=0||H<=0||S<=0||W>16384||H>16384)return 1;
    ifstream f(".work/room.txt"),bin(".work/room.bin",ios::binary);
    int n;
    if(!(f>>eye>>aim>>fov>>sun>>power>>sky>>n)||!bin)return 1;
    sun=unit(sun);mats.resize(n);
    for(auto& m:mats)f>>m.color>>m.metal>>m.rough;
    f>>n;
    while(n--){
        int m,k;f>>m>>k;vector<V> p(k),ns(k);
        bin.read((char*)p.data(),k*sizeof(V));bin.read((char*)ns.data(),k*sizeof(V));
        for(int i=0;i<k;i+=3)tris.push_back({p[i],p[i+1],p[i+2],ns[i],ns[i+1],ns[i+2],(p[i]+p[i+1]+p[i+2])*(1.f/3),m});
    }
    build(0,tris.size());
    if(mode=="direct")bounces=0;
    if(mode=="once")bounces=1;
    if(mode=="rough")mats[3].rough=.57f;
    if(mode=="matte")mats[3].metal=0;
    if(mode=="soft")soft=.167;
    if(mode=="hard")soft=.00017;
    if(mode=="sky")power=V{};
    vector<Guide> guides(W*H);vector<V> pixels(W*H);
    atomic<int> line{0};
    V z=unit(aim-eye),x=unit(cross(z,{0,1,0})),y=cross(x,z);
    float scale=2*tanf(fov*pi/360)/H;
    auto render=[&](){
        for(int j;(j=line++)<H;){
            for(int i=0;i<W;i++){
                int k=i+j*W;state=(k+7u)*268582165u;
                V c;
                for(int s=0;s<S;s++){
                    float dx=i+rnd()-W*.5f,dy=H*.5f-j-rnd();
                    c=c+radiance(Ray(eye,unit(z+x*(scale*dx)+y*(scale*dy))),guides[k]);
                }
                pixels[k]=c*(1.f/S);
            }
        }
    };
    vector<thread> pool;
    for(int i=0;i<8;i++)pool.emplace_back(render);
    for(auto& t:pool)t.join();
    // A small cross-bilateral filter keeps surface boundaries intact.
    printf("P6\n%d %d\n255\n",W,H);
    for(int k=0;k<W*H;k++){
        V p=pixels[k],c=p;float ws=1;
        auto g=guides[k];
        for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){
            int q=k+j*W+i;
            if(q<0||q>=W*H||q%W!=k%W+i||k==q)continue;
            auto h=guides[q];
            if(h.mat!=g.mat||fabs(h.depth-g.depth)>.1f||dot(g.n,h.n)<.97f)continue;
            V delta=pixels[q]-p;
            float w=expf(-.15f*(i*i+j*j)-dot(delta,delta)*(g.mat==3?30:2));
            c=c+pixels[q]*w;ws+=w;
        }
        c=c*(1/ws);
        for(float v:{c.x,c.y,c.z}){
            v=v*1.03f;
            float mapped=v*(2.51f*v+.03f)/(v*(2.43f*v+.59f)+.14f);
            putchar(int(255*powf(clamp(mapped,0.f,1.f),1/2.2f)+.5f));
        }
    }
}
