#include "trace.hpp"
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
    if(argc!=4){cerr<<"Usage: trace <mode> <width> <samples>\n";return 1;}
    string mode=argv[1]; int W=atoi(argv[2]),H=W*9/16,S=atoi(argv[3]);
    loadScene(".work/room");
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
