from f5 import build_part

def build(tr=lambda s: s, title='', desc='', P='ga5b'):
    return build_part('b', tr, title, desc, P)
