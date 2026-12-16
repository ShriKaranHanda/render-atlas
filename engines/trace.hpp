#pragma once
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
    int beg,end,l=-1,r=-1;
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
        int a=d.x>d.y?0:1;
        if(d.z>d.at(a))a=2;
        int k=(i+j)/2;
        nth_element(tris.begin()+i,tris.begin()+k,tris.begin()+j,[a](auto& u,auto& v){return u.center.at(a)<v.center.at(a);});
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
        bool a=trace(ray,n.l,hit,any);
        if(a&&any)return true;
        return trace(ray,n.r,hit,any)||a;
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
void loadScene(const string& base){
    ifstream f(base+".txt"),bin(base+".bin",ios::binary);
    int n;
    if(!(f>>eye>>aim>>fov>>sun>>power>>sky>>n)||!bin)throw runtime_error("Missing scene: "+base);
    sun=unit(sun);mats.resize(n);
    for(auto& m:mats)f>>m.color>>m.metal>>m.rough;
    f>>n;
    while(n--){
        int m,k;f>>m>>k;vector<V> p(k),ns(k);
        bin.read((char*)p.data(),k*sizeof(V));bin.read((char*)ns.data(),k*sizeof(V));
        for(int i=0;i<k;i+=3)tris.push_back({p[i],p[i+1],p[i+2],ns[i],ns[i+1],ns[i+2],(p[i]+p[i+1]+p[i+2])*(1.f/3),m});
    }
    build(0,tris.size());
}
