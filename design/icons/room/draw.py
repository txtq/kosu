#!/usr/bin/env python3
"""THE ROOM: writes set.json. Field 24 x 24, gaps 1.6, thinnest member 1.8, corners .5"""
import json
from pathlib import Path
def r(x,y,w,h,q=.5,f=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{q}"'+(f' fill="{f}"' if f else '')+'/>'
def k(x,y,w,h,q=0): return r(x,y,w,h,q,'K')
def c(x,y,R,f=''): return f'<circle cx="{x}" cy="{y}" r="{R}"'+(f' fill="{f}"' if f else '')+'/>'
def p(d,f=''): return f'<path d="{d}"'+(f' fill="{f}"' if f else '')+'/>'
def l(d,w=1.6,f='K',cap='butt'): return f'<path d="{d}" fill="none" stroke="{f}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"/>'
D={}
# machine from the side: hood, back, drip tray; portafilter with its handle; cup under it
D['espresso']=(r(4,1.6,18.6,5.2,1)+r(16.2,1.6,6.4,20.8,1)+r(2,19.3,20.5,3.1,.6)
 +r(8.6,6,4.4,3,0)+r(.4,8.4,13.8,2.4,1.1)+p('M5.800 12.5h9.200v1.700a3.700 3.700 0 0 1-3.700 3.700h-1.800a3.700 3.700 0 0 1-3.700-3.700z')+c(19.3,4.7,1.3,'K'))
# hopper, drum with a bean in its window, chute, round cooling tray on a leg
D['roastery']=(p('M1 1.200h12.400l-3.300 4.700H4.300z')+c(7.2,12,6.8)+'<g transform="rotate(35 7.200 12)"><ellipse cx="7.200" cy="12" rx="3.200" ry="4.600" fill="K"/>'+l('M7.200 7v10',1.5,'F')+'</g>'
 +p('M3 17h8.400l.6 5.400H2z')+p('M12 7.800h5a3 3 0 0 1 3 3v3h-3.600v-2.400H12z')+p('M13 15.400H23.900v1.400a1.600 1.600 0 0 1-1.600 1.600h-7.700a1.600 1.600 0 0 1-1.600-1.600z')+r(14.4,18,1.9,4.4,.2)+r(20.6,18,1.9,4.4,.2))
# shopfront: awning, window with a cup in it, door
D['cafe']=(p('M4.200 2h15.600l3.400 6.200v1.500a1.100 1.100 0 0 1-1.100 1.100H1.900A1.100 1.100 0 0 1 .8 9.700V8.200z')+l('M8.900 1.500 7.700 11M15.100 1.500l1.200 9.500')
 +r(2.3,10,19.4,12.2,.3)+k(4.1,12.4,9.8,7.8)+k(15.7,12.4,4.2,9.8)+p('M5.800 14.200h6.400v1.500a2.700 2.700 0 0 1-2.700 2.700h-1a2.700 2.700 0 0 1-2.700-2.700z'))
D['kitchen']=(c(12.2,12,5.7)+c(12.2,12,4.1,'K')+c(12.2,12,2.8)
 +p('M.2 2.500h1.500v5.200h.7V2.500h1.400v5.200h.7V2.500H6v6.700a2.200 2.200 0 0 1-1.500 2.100V21.500H1.700V11.300A2.200 2.200 0 0 1 .2 9.200z')
 +p('M19.200 2.500c2.700 0 4.500 3 4.500 7v4.200h-1.700v7.800h-2.800z'))
# teapot and a cup without a handle on a low table
D['tearoom']=(l('M11.500 8.900h1.800a2 2 0 0 1 2 2v.6a2.400 2.400 0 0 1-2.400 2.400h-1.400',1.8,'F')
 +p('M4.600 6.900h6.600c1.400 1.400 2.100 3 2.100 4.700 0 2-.8 3.700-2.200 4.900H4.700c-1.200-1-1.900-2.300-2.100-3.900L.2 8.600l1.500-1.100 1.700 1.500z')
 +r(4.3,3.7,7.2,1.7,.5)+c(7.9,2.4,1.4)+p('M17.300 11h6.500c0 3-.9 5.500-2.300 5.500h-1.900c-1.400 0-2.300-2.500-2.300-5.500z')
 +r(.6,18.1,22.8,2.3,.4)+r(3,20,2.4,2.6,.2)+r(18.6,20,2.4,2.6,.2))
# bread on the baker's shelves: one long loaf, two round ones
def loaf(x,y,w,h):
    q=h*.7; return p(f'M{x} {y+h}v-{h-q:.2f}a{q:.2f} {q:.2f} 0 0 1 {q:.2f}-{q:.2f}h{w-2*q:.2f}a{q:.2f} {q:.2f} 0 0 1 {q:.2f} {q:.2f}v{h-q:.2f}z')
D['bakery']=(loaf(2,1.6,9.2,7)+loaf(12.8,1.6,9.2,7)+l('M5.500 6.800l2.100-5.500M16.300 6.800l2.100-5.500',1.5)+r(.4,10,23.2,2.1,.3)
 +loaf(2,13.7,20,5.2)+l('M6.400 17.300l1.700-4.300M11.100 17.300l1.700-4.300M15.800 17.300l1.700-4.300',1.5)+r(.4,20.3,23.2,2.1,.3))
D['pastry']=(c(12,1.7,1.5)+p('M1.500 16.500V12.900a10.500 10.500 0 0 1 21 0V16.500h-1.700v-3.600a8.800 8.800 0 0 0-17.600 0V16.500z')
 +r(5.4,7.6,13.2,9,1)+l('M4.500 11.200h.9a2.200 1.900 0 0 0 4.400 0a2.200 1.900 0 0 0 4.400 0a2.200 1.900 0 0 0 4.400 0h.9',1.4)+r(.4,16,23.2,2.1,.5)+r(10.6,18,2.8,3,0)+r(6,20.4,12,2,.5))
D['doughnut']=(c(12,12,10.4)+c(12,12,3.8,'K')+c(19.2,3,2.9,'K')+c(22.4,6.6,2.700,'K'))
# round swivel stools along a counter, a glass with a straw on it
D['luncheonette']=(r(.4,6.6,23.2,2.8,.4)+''.join(r(x,11.6,6.6,2.8,1.3)+r(x+2.3,14,2,6.5,0)+p(f'M{x+.9} 22.400a2.400 2.400 0 0 1 4.800 0z') for x in (.4,8.7,17))
 +p('M14.400 1.800h5l-.8 5.200h-3.400z')+r(3,3.2,5,3.6,.3))
# someone sitting with a newspaper at a small round table
D['coffeehouse']=(c(7.2,3.6,2.6)+p('M4.600 7.200h4.200a1.800 1.800 0 0 1 1.800 1.800v4.600h2.200a1.800 1.800 0 0 1 1.800 1.800V22.200h-2.800v-5.400H6.400a1.800 1.800 0 0 1-1.800-1.800z')
 +l('M1.300 6.500c1.200 2.500 1.700 6 1.700 11.700v4M3 18.500h6.500M8.800 18.500v3.700',1.8,'F')
 +r(15.2,10.6,8.4,2.2,.5)+r(18.6,12.5,2,8,0)+r(16.6,20.2,6,2,.5)+p('M16.800 5.200h5.400v1.400a2.500 2.500 0 0 1-2.500 2.500h-.4a2.500 2.500 0 0 1-2.500-2.500z'))
# tree over a plank fence, table and stools in front of it
D['backyard']=(p('M1.400 8.400a10.600 7 0 0 1 21.200 0z')+r(11,4,2,18,0)+r(7.9,13.2,8.2,2.3,.4)+r(9,20.2,6,2.2,.5)
 +''.join(p(f'M{x} 12.300l1.300-1.500 1.300 1.500V22.400h-2.600z') for x in(.2,4,17.4,21.2))+r(.2,15.6,6.4,2,0)+r(17.4,15.6,6.4,2,0))
# hatch: clerk, paper bag on the ledge, wall under it
D['takeout']=(r(1.8,1.2,20.4,21.2,.5)+k(4,3.4,16,11.8)+c(7.8,6.9,2.4)+p('M4.700 15.900v-2.800a2.800 2.800 0 0 1 2.800-2.800h.6a2.800 2.800 0 0 1 2.800 2.800v2.800z')
 +p('M12.500 6.900l1.500 1.500 1.500-1.500 1.500 1.500 1.500-1.500V15.900h-6z')+r(0,15,24,2.7,.4))
D['bookshop']=(r(.6,19.4,22.8,2.8,.4)+r(1.2,3,4.6,14.8,.4)+r(7.4,6,3.4,11.8,.4)+r(12.4,1.8,3,16,.4)
 +'<g transform="rotate(-15 23.700 16.900)">'+r(19.7,3.7,4,13.2,.4)+k(19.5,6.3,4.4,1.5)+'</g>'+k(1.2,5.8,4.6,1.5))
G=(r(.8,6.2,11.6,11.6,1.3)+''.join(c(x,y,1.45,'K') for x,y in((3.9,9.3),(9.3,14.7),(3.9,14.7),(9.3,9.3)))
 +c(18.6,4.8,3.4)+p('M15.500 9.200h6.200v1.700h-1.500l2.800 6.900h-8.800l2.800-6.900h-1.500z')+r(.4,19.4,23.2,2.6,.4))
D['gamecafe']=G
D['musicspot']=(r(.8,2.4,22.4,19.2,1.2)+c(9.8,12,7.8,'K')+c(9.8,12,6.2)+c(9.8,12,1.9,'K')+l('M20.200 5.500v7.700l-3.800 4.500',1.8)+c(20.2,5.8,1.8,'K'))
def folk(xs,y=0): return ''.join(c(x,3.8+y,2.6)+p(f'M{x-3.1} {13+y}v-3.200a2.500 2.500 0 0 1 2.500-2.500h1.200a2.500 2.500 0 0 1 2.500 2.500V{13+y}z') for x in xs)
D['commons']=folk((3.9,12,20.1))+r(.4,14.5,23.2,2.8,.4)+r(2.6,16.5,2.6,6,0)+r(18.8,16.5,2.6,6,0)
# three shops on one block, each with its own sign and awning
def shop(x,aw,sign): return r(x+.6,13,5.6,9.2,.2)+k(x+2,16.4,2.8,5.8)+aw+sign
D['type-world']=(p('M.4 3.800h7.400V1.200h8.400v1.700h7.400v19.500H.4z')+k(0,7.8,24,7)+k(2.4,5,3.6,1.3)+k(9.6,3.6,4.8,2.2)+k(18.1,4.8,3.6,1.3)
 +p('M1.500 9.200h4.900l1.200 3.400v1.500H.2v-1.500z')+r(8.8,9.2,6.4,3.4,.2)+''.join(c(x,12.8,1.3) for x in(9.95,12,14.05))+p('M16.400 14.100v-1.200a3.700 3.700 0 0 1 7.400 0v1.200z')
 +k(2.2,16.2,4.4,3.8)+k(9.6,16.2,4.8,6.2)+k(17.4,16.2,4.4,3.8)+k(7.6,14,.9,8.5)+k(15.5,14,.9,8.5))
# two books and a die off the same shelf
D['type-todo']=(r(.4,19.4,23.2,2.6,.4)+r(1.2,2.4,4.6,15.4,.4)+k(1.2,5.4,4.6,1.5)+r(7.4,5,3.2,12.8,.4)+r(12.2,6.8,11,11,1.3)
 +''.join(c(x,y,1.4,'K') for x,y in((15.1,9.7),(20.3,14.9),(15.1,14.9),(20.3,9.7))))
B={'type-coffee':'espresso','type-tea':'tearoom','type-sweet':'pastry','type-old':'luncheonette','type-cause':'commons'}
for b,s in B.items(): D[b]=D[s]
FAM={'coffee':('#6b3412','#ffffff'),'tea':('#a9cf6b','#14181b'),'sweet':('#f065a6','#14181b'),'old':('#dc1f1a','#ffffff'),'world':('#1d4fd7','#ffffff'),'todo':('#ffc20a','#14181b'),'cause':('#4ddad6','#14181b')}
K=[('espresso','Espresso bar','coffee'),('roastery','Roastery','coffee'),('cafe','Neighborhood cafe','world'),('kitchen','Breakfast & lunch','world'),('tearoom','Tea room','tea'),('bakery','Bakery','sweet'),('pastry','Cake & pastry shop','world'),('doughnut','Doughnut shop','old'),('luncheonette','Luncheonette','old'),('coffeehouse','Old coffeehouse','old'),('backyard','Backyard cafe','coffee'),('takeout','Takeout spot','world'),('bookshop','Bookshop cafe','todo'),('gamecafe','Game cafe','todo'),('musicspot','Music spot','todo'),('commons','Community space','world'),
('type-coffee','Serious coffee','coffee'),('type-tea','Tea & matcha','tea'),('type-sweet','Sweet tooth','sweet'),('type-old','Old New York','old'),('type-world','Around the world','world'),('type-todo','Something to do','todo'),('type-cause','Good cause','cause')]
(Path(__file__).parent/'set.json').write_text(json.dumps({i:{'label':n,'color':FAM[f][0],'on':FAM[f][1],'svg':D[i]} for i,n,f in K},indent=1))
