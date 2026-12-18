def skip_dark_lights():      # hide_render while a light's energy is exactly 0 (one frame margin for motion blur)
    n=0
    for o in bpy.data.objects:
        if o.type!='LIGHT' or not o.data.animation_data or not o.data.animation_data.action: continue
        ad=o.data.animation_data;fc=None
        for ly in ad.action.layers:
            for st in ly.strips:
                cb=st.channelbag(ad.action_slot)
                if cb: fc=next((c for c in cb.fcurves if c.data_path=='energy'),fc)
        if not fc: continue
        if o.animation_data and o.animation_data.action and any(c.data_path=='hide_render' for ly in o.animation_data.action.layers for st in ly.strips for cb in st.channelbags for c in cb.fcurves): continue
        E_=[abs(fc.evaluate(f))<1e-6 for f in range(-2,N+2)];H_=[all(E_[i:i+5]) if i+5<=len(E_) else all(E_[i:]) for i in range(N)]
        if not any(H_): continue
        pv=None
        for f,h in enumerate(H_):
            if h!=pv: o.hide_render=h;o.keyframe_insert('hide_render',frame=f);pv=h
        n+=1
    print('dark lights skipped:',n,flush=True)
