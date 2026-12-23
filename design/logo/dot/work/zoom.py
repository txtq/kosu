import sys;from PIL import Image
a,b,x,y,w,h,k=sys.argv[1:]; Image.open(a).crop((int(x),int(y),int(x)+int(w),int(y)+int(h))).resize((int(w)*int(k),int(h)*int(k)),0).save(b)
