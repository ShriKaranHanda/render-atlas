"""Original instrumental cues & interface foley. Run with NumPy and SciPy."""
from pathlib import Path
import json
import sys
import numpy as np
from scipy import signal
from scipy.io.wavfile import write

ROOT = Path('.work/film')
RATE = 48000
TAU = np.pi * 2
def time(n):
    return np.arange(round(RATE*n)) / RATE

def hz(midi):
    return 440 * 2 ** ((midi-69)/12)

def sine(f, t):
    return np.sin(TAU*f*t)

def filt(x, cutoff, kind='lowpass'):
    sos = signal.butter(2,cutoff,kind,fs=RATE,output='sos')
    return signal.sosfilt(sos,x,axis=0)

class Studio:
    def __init__(self,index,duration,bpm):
        self.out = np.zeros((round(duration*RATE),2))
        self.wet = np.zeros_like(self.out)
        self.index,self.b,self.length = index,60/bpm,duration
        self.rng=np.random.default_rng(310+index)

    def mix(self,at,x,amp,pan=0,send=0):
        if at>=self.length:
            return
        start=max(0,round(at*RATE))
        x=x[max(0,-round(at*RATE)):][:len(self.out)-start]
        if len(x)==0:
            return
        x=x.copy()
        n=min(round(.007*RATE),len(x))
        x[-n:]*=np.linspace(1,0,n)
        pos=(np.asarray(pan)+1)*np.pi/4
        stereo=amp*np.column_stack((x*np.cos(pos),x*np.sin(pos)))
        self.out[start:start+len(x)] += stereo
        if send:
            self.wet[start:start+len(x)] += stereo*send

    def pluck(self,at,note,amp=.13,pan=0,decay=.22,color=0):
        t=time(4.8*decay)
        f=hz(note)
        phi=TAU*f*t+.06*sine(4.7,t)
        bell=1.62 if color==1 else 1.0
        fm=.73*np.sin(bell*phi)*np.exp(-t/.059)
        x=(np.sin(phi+fm)+.22*np.sin(2.006*phi)*np.exp(-t/.2)+.12*np.sin(3.01*phi)*np.exp(-t/.13))
        if color==2:
            x=.82*np.tanh(1.45*(x+.16*np.sin(phi*5)*np.exp(-t/.07)))
        env=(1-np.exp(-t/.003))*np.exp(-t/decay)
        self.mix(at,x*env,amp,pan,.32)
        self.mix(at+self.b*.75,x*env,amp*.18,-pan*.84,.15)

    def pad(self,at,notes,duration,amp=.046):
        t=time(duration+.6)
        env=(1-np.exp(-t/.11))*np.clip((duration+.58-t)/.74,0,1)**2
        for i,n in enumerate(notes):
            f=hz(n)
            p=TAU*f*t+.15*sine(1.72,t)
            sig=(np.sin(p)+.6*np.sin(p*1.0026)+.22*np.sin(p*2.002)+.1*np.sin(p*3.004))
            self.mix(at,env*sig,amp,(-1)**i*(.28+i*.14),.33)

    def bass(self,at,note,duration,amp=.27):
        t=time(duration)
        p=TAU*hz(note)*t+.2*(1-np.exp(-t/.008))
        shape=(1-np.exp(-t/.008))*np.minimum(1,np.maximum(0,(duration-t)/.072))
        body=np.sin(p)+.29*np.sin(2*p)+.14*np.sin(3*p)*np.exp(-t/.16)
        self.mix(at,np.tanh(body*1.22)*shape,amp)

    def kick(self,at,amp=1):
        t=time(.52)
        p=TAU*(50*t+4.65*(1-np.exp(-t/.030)))
        x=np.sin(p)*np.exp(-t/.118)*(1-np.exp(-t/.0008))
        x+=.075*self.rng.standard_normal(len(t))*np.exp(-t/.004)
        self.mix(at,np.tanh(1.4*x),.58*amp)

    def noise(self,t,freq):
        x=filt(self.rng.standard_normal(len(t)),freq,'bandpass')
        return x/np.maximum(np.std(x),1e-8)

    def hat(self,at,amp=.042,length=.023,pan=.22):
        t=time(length*5)
        x=self.noise(t,[6700,13300])*(1-np.exp(-t/.00045))*np.exp(-t/length)
        self.mix(at,x,amp,pan,.064)

    def clap(self,at,amp=1):
        t=time(.34)
        x=self.noise(t,[880,8300])
        env=np.exp(-t/.058)+.32*np.exp(-np.maximum(t-.016,0)/.015)*(t>.016)
        x=x*env+.91*sine(187,t)*np.exp(-t/.068)
        self.mix(at,x*(1-np.exp(-t/.001)),.102*amp,-.06,.18)

    def click(self,at,amp=.15,pan=0,freq=1190):
        t=time(.064)
        button=(sine(freq,t)+.43*sine(freq*1.56,t)+.45*self.noise(t,[580,4400]))
        self.mix(at,button*np.exp(-t/.008)*(1-np.exp(-t/.0007)),amp,pan,.09)
        self.mix(at+.034,button*np.exp(-t/.005),amp*.46,-pan,.04)

    def sweep(self,at,duration,amp=.06,direction=1):
        t=time(duration)
        u=t/duration
        env=np.sin(u*np.pi)**2.9
        x=self.noise(t,[430,3050])*.75+self.noise(t,[120,470])*.58
        self.mix(at,x*env,amp,direction*(u*2-1),.15)

    def finish(self):
        t=time(1.32)
        for k in range(2):
            ir=self.noise(t,[170,4600])*(np.exp(-t/.27))*(t>.029)
            ir/=np.linalg.norm(ir)
            self.out[:,k]+=signal.fftconvolve(self.wet[:,k],ir)[:len(self.out)]
        self.out=filt(self.out,32,'highpass')
        self.out*=np.minimum(1,time(self.length)[:,None]*62)
        fade=int(.52*RATE)
        self.out[-fade:]*=(.5+.5*np.cos(np.linspace(0,np.pi,fade)))[:,None]
        # Preserve transients with a gentle soft clip at the final output.
        level=np.sqrt(np.mean(self.out**2))
        master=.87*np.tanh(self.out*.192/level)
        write(ROOT/('v%d.wav'%self.index),RATE,np.int16(master*32767))
        print('Score',self.index,len(master),'samples. Peak',round(np.max(np.abs(master)),3))

def reveal():
    m=Studio(1,28,120)
    chords=[
      (38,[57,62,65,72]), (34,[53,57,62,65]), (34,[53,57,62,65]),
      (36,[55,60,64,67]), (38,[57,62,65,69]), (41,[57,60,65,72]),
      (34,[53,57,62,65]), (36,[55,60,64,67]), (38,[57,60,65,69])]
    for k,(root,ch) in enumerate(chords):
        at=k*3
        m.pad(at,ch,2.81,.039)
        m.bass(at+.016,root,1.2 if k<2 else .62,.21)
        if k>=2:
            for off,n in [(.75,root+12),(1.46,root),(2.25,root+7)]:
                m.bass(at+off,n,.47,.163)
        seq=[1,2,3,2,1,0,2,3] if k%2 else [0,2,3,2,1,3,1,2]
        for i,n in enumerate(seq):
            if k<2 and i%2 or k==8 and i>=4:
                continue
            m.pluck(at+i*.375,ch[n]+(12 if i%3==0 else 0),.139 if i%2==0 else .075,
                    (-1)**i*(.14+.065*i),.32 if k<2 else .19,1)
        if k==8:
            break
        for i in range(6):
            beat=at+i*.5
            if k>=2 or i in (0,3):
                if i in [0,3,4]:
                    m.kick(beat,.9 if k>=2 else .63)
                if i in [1,5] and k>=2:
                    m.clap(beat,.88)
                m.hat(beat+.25,.031,.045 if i==5 else .019)
                if 2<=k<6:
                    m.hat(beat+.125,.018,.011,-.23)
        if 2<=k<6:
            for i in range(4):
                m.click(at+i*.75,.053,(-1)**i*.41,795+i*91)
    for at,d in [(.14,2.35),(2.62,.57),(5.18,.97),(17.55,.8),(22.56,1.34),(24.68,1.06)]:
        m.sweep(at,d,.051,-1)
    for at,n in [(15.33,81),(15.44,88),(16.02,69)]:
        m.pluck(at,n,.13,.41,.19)
    m.kick(25.5,.8)
    m.pad(25.5,[53,57,62,65,69],2,.032)
    m.bass(25.5,38,1.92,.225)
    for i,n in enumerate([69,76,81]):
        m.pluck(25.5+i*.113,n,.172,-.2+.2*i,.51)
    m.finish()

def slider():
    m=Studio(2,25,128)
    chords=[(33,[52,55,59,60]),(36,[52,55,59,64]),(41,[52,57,60,67]),(38,[53,57,60,64])]
    for i in range(12):
        root,ch=chords[i%4]
        at=i*4*m.b
        for j in range(4):
            now=at+j*m.b
            m.kick(now,1 if j==0 else .68)
            if j in [1,3]:
                m.clap(now,.87)
            m.hat(now+.5*m.b,.04,.042,(-1)**j*.33)
            if i>3:
                m.hat(now+.77*m.b,.019,.015,-.37)
        for j,n,du in [(0,root,.63),(1.5,root+12,.35),(2.46,root+7,.45),(3.28,root,.39)]:
            m.bass(at+(j+.05)*m.b,n,du*m.b,.247)
        for j,n in enumerate([1,3,2,0,1,2,3,2]):
            if j in [1,4] and i%2:
                continue
            m.pluck(at+j*.5*m.b,ch[n]+(12 if j%3==0 else 0),.12 if j%3==0 else .077,
                (-1)**i*(.59-j*.16),.096 if j%2 else .16,2)
        for j in [0,1.48,2.99]:
            for n in ch[1:]:
                m.pluck(at+j*m.b,n,.052,-.24,.109,2)
        m.pad(at,ch,1.3,.02)
        m.sweep(at+.12,1.56,.029,(-1)**(i+1))
        m.click(at+.012,.099,.58*(-1)**i,1290)
    m.kick(19.71,.83)
    for j in range(3):
        m.pluck(21.64+.055*j,[76,81,88][j],.149,.18,.18)
    m.sweep(22.10,.61,.048)
    m.pad(22.5,[52,55,60,64,69],1.94,.045)
    m.kick(22.5,.86);m.bass(22.54,33,1.79,.22)
    for j,n in enumerate([60,67,76,81]):
        m.pluck(22.5+j*m.b*.34,n,.148,j*.15-.3,.42,1)
    m.finish()

def speedrun():
    m=Studio(3,29.6,150)
    chords=[(35,[54,57,62,66]),(31,[54,57,59,62]),(38,[54,57,61,64]),(33,[52,57,59,61])]
    for k in range(17):
        at=k*1.6
        root,ch=chords[(k+2)%4]
        m.pad(at,ch,1.21,.023 if k<15 else .036)
        seq=[0,1,3,2,1,3,2,0] if k%2==0 else [3,2,1,0,1,2,0,3]
        for i,n in enumerate(seq):
            if i in [3,6] or (k%4==2 and i in [1,4]):
                continue
            m.pluck(at+.2*i,ch[n]+(12 if i in (0,5) else 0),.11 if i%2==0 else .076,
                    (-1)**i*.31,.113 if k<15 else .22,0)
        if k<15:
            for offset in (0,.6,.8) if k%2 else (0,.7,1.0):
                m.kick(at+offset,.85 if offset==0 else .68)
            for offset in (.4,1.2):
                m.clap(at+offset,.8)
            for i in range(8):
                m.hat(at+i*.2,.034 if i%2 else .018,.027 if i%2 else .011,(-1)**i*.19)
            for i,pitch,d in [(0,root,.35),(.61,root+12,.16),(.8,root,.29),(1.28,root+7,.205)]:
                m.bass(at+i+.014,pitch,d,.216)
    cues=json.loads((ROOT/'tour'/'track.json').read_text())
    for stamp in cues['clicks']:
        px=cues['track'][round(stamp*30)]['x']
        m.click(stamp+1.6,.165,(px-720)/1200,1120+stamp*25)
    for start in (5.7,14.3):
        for j in range(5):
            m.click(start+j*.1,.09,-.23,690+86*(j%3))
    for t in [1.46,19.51]:
        m.click(t,.17)
    for t in [1.3,5.1,6.42,9.36,13.78,15.08,19.3,20.46,21.72,23.45,25.78]:
        m.sweep(t,1.02 if t>23 else .53,.038,(-1)**int(t*10))
    for j,n in enumerate([78,81,88]):
        m.pluck(16.43+.086*j,n,.163,.23,.20,1)
    m.kick(26.81)
    m.bass(26.82,38,1.91,.235)
    m.pad(26.8,[54,57,61,64,69],2.1,.043)
    for j,n in enumerate([62,69,76,78,81]):
        m.pluck(26.78+.127*j,n,.14,-.3+j*.15,.43,1)
    m.finish()

if __name__=='__main__':
    ROOT.mkdir(parents=True, exist_ok=True)
    for score in ((reveal,) if '--reveal' in sys.argv else (reveal, slider, speedrun)):
        score()
