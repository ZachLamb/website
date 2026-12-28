Color Cycle's compiled WebGPU engine, from commit 784ce75 of the private `ZachLamb/color-cycle` repository.
Do not edit these files. To update them, build there and copy `web/src/engine/webgpu/` and the places' `.cycz` files again.

The scenes are kept as Brotli, which is up to a third smaller than the gzip they come in. `vercel.json` says so to browsers, which then unpack them. To make one:

```sh
gzip -dc wide.cycz | brotli -q 11 --lgwin=24 -o src/assets/places/avalanche-lake-wide.scene.br
```
