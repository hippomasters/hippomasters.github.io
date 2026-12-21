/* Facts about the five projects, used by the "Ask about my work" retrieval demo. Every line comes from the project READMEs and measured results. */
window.CORPUS = [
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'Audio Q&A answers questions about a meeting recording and cites the speaker and the time of every answer. It runs on a local machine, so the audio stays private.' },
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'When the recording does not contain the answer, the system says so instead of guessing. The answer format carries an answerable flag and a list of cited passages.' },
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'Speech is transcribed with Cohere Transcribe 2.0, and NVIDIA Nemotron-3-Diarization works out which speaker said what.' },
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'Each speaker turn becomes a passage in a SQLite database, searchable by keyword with FTS5 and by meaning with sqlite-vec vectors. The two searches run together as hybrid retrieval.' },
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'Retrieved passages are reranked with Qwen3-Reranker, which keeps the best five.' },
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'A local language model served through Ollama, with LangChain structured output, writes the answer and the numbers of the passages it used. A citation check then drops citations that do not match a retrieved passage and refuses to answer if none are left, which guards against hallucination.' },
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'Evaluation: word error rate is 20.2% against 27.1% for Whisper with pyannote, and 93.3% of words are credited to the right speaker against 88.6%.' },
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'Retrieval evaluation: the right passage is in the top five for 94.7% of 1,037 held-out questions over 60 AMI meetings.' },
  { p: 'Audio Q&A', r: 'audio-qa-app', t: 'Latency: the median time from a new 11 to 31 minute recording to the first answer is 26 seconds on an RTX 4070 Laptop.' },
  { p: 'Document AI', r: 'paddleocr-vl-quantization-capstone', t: 'Document AI compresses PaddleOCR-VL-1.6, a model that reads scanned pages into text, tables and formulas, so it needs less memory and runs faster on ordinary hardware.' },
  { p: 'Document AI', r: 'paddleocr-vl-quantization-capstone', t: 'Quantization method: weight-only GPTQ to 8 bits and 4 bits at group size 128 across 234 weight matrices, calibrated on 512 DocLayNet pages.' },
  { p: 'Document AI', r: 'paddleocr-vl-quantization-capstone', t: 'Benchmark: all 1,651 pages of OmniDocBench v1.6, scored with the official evaluator. Overall score is 96.38 for BF16, 96.34 at 8 bit and 93.74 at 4 bit.' },
  { p: 'Document AI', r: 'paddleocr-vl-quantization-capstone', t: 'Size: the weights file shrinks from 1.92 GB to 1.53 GB at 8 bit, which is 20% smaller, and to 1.33 GB at 4 bit, which is 31% smaller.' },
  { p: 'Document AI', r: 'paddleocr-vl-quantization-capstone', t: 'Speed: time per page falls from 6.39 seconds to 5.58 at 8 bit and 5.34 at 4 bit, which is 1.16 times faster. That is 674 pages an hour against 563.' },
  { p: 'Document AI', r: 'paddleocr-vl-quantization-capstone', t: 'Serving pipeline: PP-DocLayoutV3 finds layout regions, each region is cropped, PaddleOCR-VL-1.6 served with vLLM reads the crops, and the page comes out as Markdown and JSON.' },
  { p: 'Document AI', r: 'paddleocr-vl-quantization-capstone', t: 'Both compressed models are released publicly on Hugging Face, and a local browser demo compares the three models side by side.' },
  { p: 'Delhi PM2.5 forecast', r: 'delhi-pm25-forecast', t: 'The Delhi forecast predicts daily PM2.5 for the next 7 days with a calibrated 90% range. It updates every morning from 25 CPCB government monitoring stations plus weather forecasts.' },
  { p: 'Delhi PM2.5 forecast', r: 'delhi-pm25-forecast', t: 'The forecast is the average of three models: LightGBM gradient boosting, a small PyTorch neural network and dynamic harmonic regression. A calibration step turns it into the likely range.' },
  { p: 'Delhi PM2.5 forecast', r: 'delhi-pm25-forecast', t: 'Backtest over 2022 to 2026 on 11,620 forecasts: the typical miss is 17, 21 and 23 µg/m³ at 1, 3 and 7 days ahead, against 21, 31 and 37 for assuming tomorrow equals today.' },
  { p: 'Delhi PM2.5 forecast', r: 'delhi-pm25-forecast', t: 'Calibration: the real value falls inside the 90% range on about 91 of 100 forecasts.' },
  { p: 'Delhi PM2.5 forecast', r: 'delhi-pm25-forecast', t: 'Last winter, from November 2025 to February 2026, Delhi was Very poor or Severe on 93 of 120 days.' },
  { p: 'Vinyl Bar', r: 'vinyl-bar', t: 'Vinyl Bar is a Spotify panel for Linux desktops. One icon in Waybar opens a native GTK 4 and libadwaita panel.' },
  { p: 'Vinyl Bar', r: 'vinyl-bar', t: 'Playback runs through a local Spotify Connect player, and the Spotify Web API supplies the library, playlists and search.' },
  { p: 'Vinyl Bar', r: 'vinyl-bar', t: 'Released as v0.2.0 with packages built by CI for Arch, Debian and Fedora.' },
  { p: 'OKeyLitCtl', r: 'okeylitctl', t: 'OKeyLitCtl is a Linux kernel module and command-line tool that sets the four-zone RGB keyboard of HP OMEN laptops through the firmware WMI interface.' },
  { p: 'OKeyLitCtl', r: 'okeylitctl', t: 'It writes only the colour bytes, reads them back to verify, and refuses laptops it has not been tested on. It installs as a DKMS package.' },
  { p: 'OKeyLitCtl', r: 'okeylitctl', t: 'The zones in firmware order are Right, Center, Left and WASD. The command is okeylitctl colors followed by four RRGGBB values.' },
  { p: 'About', r: '', t: 'Aditya Gadwal is a B.Tech student in AI and ML at NMIMS MPSTME Shirpur, 2023 to 2027, applying for AI/ML engineer roles.' },
  { p: 'About', r: '', t: 'Stack across the projects: Python, PyTorch, vLLM, LangChain, Ollama, SQLite with sqlite-vec, LightGBM, GPTQ, Hugging Face, GitHub Actions, GTK 4, and C on the Linux kernel.' }
];
window.ASK_SAMPLES = [
  'How do you stop the model from making things up?',
  'What did you do to compress the document model?',
  'How accurate is the Delhi forecast?',
  'What stack do you use?',
  'What is your favourite colour?'
];
