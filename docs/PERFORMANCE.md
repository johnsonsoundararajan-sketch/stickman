# Phase 7 measurements

| Episode | Frames | Worker seconds | Peak sampled MiB | Peak sampled job folder MiB | Samples |
|---|---:|---:|---:|---:|---:|
| 1 | 1800 | 83.889 | 945.0 | 111.8 | 14 |
| 2 | 3600 | 211.663 | 954.3 | 228.3 | 49 |
| 3 | 5400 | 282.951 | 1017.4 | 312.0 | 65 |

Windows working sets sampled by tests/measure7.ps1 about every four seconds for the render worker and descendants. Episode 1 sampling began mid-run. Short peaks may be missed and shared pages may count twice. The driving browser, system memory, retained outputs and separate voice cache are outside these measurements. Timings include verification with cached speech. Online synthesis adds provider latency.

One job renders sequentially, streams JPEG frames to FFmpeg and retains verified segments for retries after failure. Successful renders release intermediate files. Final and draft settings stay explicit.


---

## Historical notes from earlier phases

# Performance on Windows 11, CPU capture

|File|Encode seconds|Frames/s|Bytes|
|---|---:|---:|---:|
|2D-720-edge-30a999c1.mp4|6.70|44.79|2138837|
|2D-720-edge-c8cd57b6.mp4|6.29|47.69|2138837|
|2D-720-foley-0bbef02c.mp4|9.61|31.21|1755687|
|2.5D-720-edge-34ba9489.mp4|10.17|29.50|2288517|
|2.5D-720-edge-d8e8fc10.mp4|7.37|40.71|2288517|
|2.5D-720-foley-84110be2.mp4|11.48|26.14|1891940|
|2D-1080-edge-c6e234d3.mp4|12.39|24.22|2590920|
|2D-1080-edge-dd4cf329.mp4|10.53|28.49|3183172|
|2D-1080-foley-4c4517da.mp4|16.69|17.97|2613675|
|2.5D-1080-edge-8ca8dbbf.mp4|17.83|16.83|3011613|
|2.5D-1080-edge-f405e9be.mp4|16.29|18.42|3548559|
|2.5D-1080-foley-fd3f9c7b.mp4|21.95|13.67|2992686|

HD=False peak sampled aggregate working set 858054656 bytes
HD=True peak sampled aggregate working set 1475727360 bytes
HD=False peak sampled aggregate working set 953655296 bytes
HD=True peak sampled aggregate working set 1672421376 bytes
HD=False peak sampled aggregate working set 1003544576 bytes
HD=True peak sampled aggregate working set 1134592000 bytes
HD=True peak sampled aggregate working set 1067118592 bytes
HD=True peak sampled aggregate working set 1839988736 bytes


Wall time covers drawing, streaming and encoding. Verification is separate. Memory sampled every 350 ms for newly started Node, Chrome and FFmpeg processes across both modes. Concurrent new processes could affect estimates. See JSON for measured loudness and probe data.