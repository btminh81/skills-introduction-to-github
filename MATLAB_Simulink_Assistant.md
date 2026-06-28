# Trợ Lý Hướng Dẫn Dự Án MATLAB Simulink

## Hệ Thống Điện | AIoT | Truyền Động Điện

---

## Mục Lục

1. [Giới Thiệu](#1-giới-thiệu)
2. [Hệ Thống Điện (Power Systems)](#2-hệ-thống-điện-power-systems)
3. [AIoT – Trí Tuệ Nhân Tạo & IoT](#3-aiot--trí-tuệ-nhân-tạo--iot)
4. [Truyền Động Điện (Electric Drives)](#4-truyền-động-điện-electric-drives)
5. [Quy Trình Thực Hiện Dự Án](#5-quy-trình-thực-hiện-dự-án)
6. [Toolbox Tham Khảo](#6-toolbox-tham-khảo)
7. [Mẫu Code & Block Thường Dùng](#7-mẫu-code--block-thường-dùng)
8. [Lỗi Thường Gặp & Cách Xử Lý](#8-lỗi-thường-gặp--cách-xử-lý)

---

## 1. Giới Thiệu

Trợ lý này hỗ trợ thiết kế, mô phỏng và phân tích hệ thống kỹ thuật điện bằng **MATLAB/Simulink**. Ba lĩnh vực chính được bao gồm:

| Lĩnh vực | Ứng dụng điển hình | Toolbox chính |
|---|---|---|
| Hệ thống điện | Lưới điện, bộ biến đổi công suất, năng lượng tái tạo | Simscape Electrical, Power Systems Toolbox |
| AIoT | Thu thập dữ liệu cảm biến, học máy nhúng, điều khiển thông minh | Deep Learning Toolbox, ThingSpeak, MATLAB Mobile |
| Truyền động điện | Điều khiển động cơ DC/AC, inverter, biến tần | Motor Control Blockset, Simscape Electrical |

---

## 2. Hệ Thống Điện (Power Systems)

### 2.1 Mô Phỏng Lưới Điện

**Bước thực hiện:**

```
1. Mở Simulink → Library Browser
2. Chọn: Simscape → Electrical → Specialized Power Systems
3. Kéo block: Three-Phase Source, Transformer, Load
4. Kết nối các phần tử theo sơ đồ nguyên lý
5. Thêm Scope/Powergui để hiển thị kết quả
```

**Ví dụ – Mô phỏng hệ thống điện 3 pha đơn giản:**

```matlab
% Thiết lập tham số lưới điện
Vbase = 220;        % Điện áp cơ sở (V)
Fbase = 50;         % Tần số (Hz)
Pload = 10e3;       % Công suất tải (W)
Qload = 5e3;        % Công suất phản kháng (VAR)
Zload = Vbase^2 / sqrt(Pload^2 + Qload^2);

% Chạy mô phỏng
sim('power_system_model');

% Phân tích kết quả
THD = thd(Ia_data, Fs);
fprintf('THD dòng điện pha A: %.2f%%\n', THD * 100);
```

### 2.2 Bộ Biến Đổi Công Suất (Power Converters)

#### Bộ Chỉnh Lưu (Rectifier)

| Loại | Block Simulink | Ứng dụng |
|---|---|---|
| Chỉnh lưu 1 pha bán sóng | Diode | Nguồn đơn giản |
| Chỉnh lưu 1 pha toàn sóng | Universal Bridge (Diodes) | Nguồn AC→DC |
| Chỉnh lưu 3 pha có điều khiển | Universal Bridge (Thyristors) | Truyền động DC |

**Tham số cần thiết lập:**
- Điện áp đầu vào (Vin_rms)
- Tần số nguồn (f = 50 Hz)
- Điện trở/tụ lọc đầu ra (R_load, C_filter)
- Góc kích (α) cho thyristor

#### Bộ Nghịch Lưu (Inverter)

```matlab
% Tham số bộ nghịch lưu 3 pha
Vdc  = 400;         % Điện áp DC bus (V)
fsw  = 10e3;        % Tần số đóng cắt (Hz)
fout = 50;          % Tần số đầu ra (Hz)
ma   = 0.9;         % Chỉ số điều chế biên độ

% Tính điện áp đầu ra (điều chế SPWM)
Vout_peak = ma * Vdc / 2;
Vout_rms  = Vout_peak / sqrt(2);
fprintf('Điện áp đầu ra (RMS): %.1f V\n', Vout_rms);
```

### 2.3 Năng Lượng Tái Tạo

#### Hệ Thống Pin Mặt Trời (PV System)

**Cấu trúc mô hình Simulink:**
```
[PV Array] → [DC-DC Boost Converter] → [DC Bus] → [Inverter] → [Lưới điện]
                      ↑
              [MPPT Controller (P&O)]
```

```matlab
% Tham số module pin mặt trời
Voc   = 37.2;   % Điện áp hở mạch (V)
Isc   = 8.9;    % Dòng ngắn mạch (A)
Vmpp  = 30.1;   % Điện áp tại điểm MPP (V)
Impp  = 8.0;    % Dòng tại điểm MPP (A)
Pmpp  = Vmpp * Impp;

% Thuật toán MPPT – Pertub & Observe
dP = P_new - P_old;
dV = V_new - V_old;
if dP / dV > 0
    V_ref = V_ref + delta_V;   % Tăng điện áp
else
    V_ref = V_ref - delta_V;   % Giảm điện áp
end
```

#### Turbine Gió (Wind Turbine)

```matlab
% Hệ số công suất Cp theo góc pitch và tỉ số tốc độ đầu mút
lambda = omega_r * R / v_wind;     % Tip speed ratio
Cp     = 0.5 * (116/lambda_i - 0.4*beta - 5) .* exp(-21./lambda_i);

% Công suất cơ học khai thác được
P_mech = 0.5 * rho * A * v_wind.^3 .* Cp;
```

---

## 3. AIoT – Trí Tuệ Nhân Tạo & IoT

### 3.1 Thu Thập Dữ Liệu Cảm Biến

#### Kết Nối Arduino / Raspberry Pi với MATLAB

```matlab
% Kết nối Arduino
a = arduino('COM3', 'Uno', 'Libraries', {'SPI', 'I2C'});

% Đọc cảm biến nhiệt độ (LM35 – analog)
for i = 1:100
    volt = readVoltage(a, 'A0');
    temperature(i) = volt * 100;   % LM35: 10mV/°C
    timestamp(i)   = i * 0.1;      % 100ms mỗi mẫu
    pause(0.1);
end

% Vẽ đồ thị
plot(timestamp, temperature);
xlabel('Thời gian (s)'); ylabel('Nhiệt độ (°C)');
title('Dữ liệu cảm biến nhiệt độ thời gian thực');
```

#### Gửi Dữ Liệu Lên ThingSpeak (IoT Cloud)

```matlab
% Cấu hình ThingSpeak
channelID  = 'YOUR_CHANNEL_ID';
writeKey   = 'YOUR_WRITE_API_KEY';
readKey    = 'YOUR_READ_API_KEY';

% Gửi dữ liệu
thingSpeakWrite(channelID, [temperature, humidity, voltage], ...
    'Fields', [1, 2, 3], ...
    'WriteKey', writeKey);

% Đọc dữ liệu
data = thingSpeakRead(channelID, 'Fields', 1, ...
    'NumPoints', 100, 'ReadKey', readKey);
```

### 3.2 Học Máy cho Hệ Thống Điện

#### Phát Hiện Lỗi (Fault Detection) bằng Machine Learning

```matlab
% Bước 1: Chuẩn bị dữ liệu
load('motor_vibration_data.mat');   % features: [N x M], labels: [N x 1]

% Bước 2: Chia tập huấn luyện / kiểm thử
cv = cvpartition(size(features, 1), 'HoldOut', 0.2);
X_train = features(cv.training, :);
X_test  = features(cv.test, :);
y_train = labels(cv.training);
y_test  = labels(cv.test);

% Bước 3: Huấn luyện mô hình SVM
SVMModel = fitcsvm(X_train, y_train, ...
    'KernelFunction', 'rbf', ...
    'BoxConstraint',  1, ...
    'Standardize',    true);

% Bước 4: Đánh giá
y_pred = predict(SVMModel, X_test);
accuracy = sum(y_pred == y_test) / numel(y_test) * 100;
fprintf('Độ chính xác phát hiện lỗi: %.2f%%\n', accuracy);

% Confusion matrix
confusionchart(y_test, y_pred);
```

#### Dự Báo Tải Điện bằng LSTM

```matlab
% Chuẩn bị chuỗi thời gian
data     = load_profile_data;          % Dữ liệu tải điện (kW)
numObs   = length(data);
trainRatio = 0.8;
XTrain   = data(1:round(trainRatio*numObs)-1);
YTrain   = data(2:round(trainRatio*numObs));

% Chuẩn hóa dữ liệu
mu    = mean(XTrain);
sigma = std(XTrain);
XTrainNorm = (XTrain - mu) / sigma;
YTrainNorm = (YTrain - mu) / sigma;

% Định nghĩa mạng LSTM
layers = [
    sequenceInputLayer(1)
    lstmLayer(100, 'OutputMode', 'sequence')
    dropoutLayer(0.2)
    lstmLayer(50, 'OutputMode', 'last')
    fullyConnectedLayer(1)
    regressionLayer
];

% Tùy chọn huấn luyện
options = trainingOptions('adam', ...
    'MaxEpochs',        150, ...
    'MiniBatchSize',    32, ...
    'InitialLearnRate', 0.001, ...
    'GradientThreshold', 1, ...
    'Verbose',          false, ...
    'Plots',            'training-progress');

net = trainNetwork(XTrainNorm, YTrainNorm, layers, options);
```

### 3.3 Simulink với Embedded Coder (Code Generation)

```
Quy trình triển khai AIoT nhúng:
┌─────────────────────────────────────────────────┐
│  Mô hình Simulink → Code Generation (C/C++)     │
│  → Flash lên vi điều khiển (STM32 / Arduino)    │
│  → Kết nối MQTT → Cloud (AWS IoT / ThingSpeak)  │
└─────────────────────────────────────────────────┘
```

**Thiết lập Code Generation:**
1. Model Settings → Solver: Fixed-step, Ts = 0.001s
2. Code Generation → System Target File: `ert.tlc`
3. Chọn Hardware: STM32 Nucleo hoặc Arduino Mega
4. Build → Deploy to Hardware

---

## 4. Truyền Động Điện (Electric Drives)

### 4.1 Điều Khiển Động Cơ DC

#### Mô Hình Động Cơ DC

```matlab
% Tham số động cơ DC
Ra   = 0.5;    % Điện trở phần ứng (Ω)
La   = 0.01;   % Điện cảm phần ứng (H)
Kb   = 0.8;    % Hằng số sức phản điện (V·s/rad)
Kt   = 0.8;    % Hằng số mô men (N·m/A)
J    = 0.05;   % Mô men quán tính (kg·m²)
B    = 0.01;   % Hệ số ma sát nhớt (N·m·s/rad)

% Hàm truyền động cơ DC
% Ia(s)/Va(s) = 1 / (La*s + Ra)
% omega(s)/Ia(s) = Kt / (J*s + B)

s  = tf('s');
G_armature = 1 / (La*s + Ra);
G_motor    = Kt / (J*s + B);
G_dc       = G_armature * G_motor / (1 + G_armature * G_motor * Kb);
```

#### Bộ Điều Khiển PID Tốc Độ

```matlab
% Thiết kế PID bằng pidtune
Kp_init = 10; Ki_init = 5; Kd_init = 0.1;
C_pid = pid(Kp_init, Ki_init, Kd_init);

% Tự động chỉnh định
opts = pidtuneOptions('CrossoverFrequency', 100, 'PhaseMargin', 60);
[C_tuned, info] = pidtune(G_dc, 'PID', opts);

fprintf('Kp = %.4f\n', C_tuned.Kp);
fprintf('Ki = %.4f\n', C_tuned.Ki);
fprintf('Kd = %.4f\n', C_tuned.Kd);

% Kiểm tra đáp ứng bước
T_cl = feedback(C_tuned * G_dc, 1);
step(T_cl);
title('Đáp ứng bước tốc độ động cơ DC');
```

### 4.2 Điều Khiển Động Cơ PMSM (FOC)

#### Field-Oriented Control (Điều Khiển Tựa Từ Thông)

```
Cấu trúc FOC:
┌──────────────────────────────────────────────────────┐
│  ω_ref → [PI_ω] → iq_ref                             │
│                        ↓                             │
│           id_ref=0 → [PI_d] → Vd ─┐                 │
│                    → [PI_q] → Vq ─┤→ [iDQ→αβ→abc]  │
│                                   └→ [SVPWM]→ VSI   │
│  [abc→αβ→dq] ← [Encoder/Resolver] ← PMSM           │
└──────────────────────────────────────────────────────┘
```

```matlab
% Tham số PMSM
Rs   = 0.958;    % Điện trở stator (Ω)
Ld   = 5.25e-3;  % Điện cảm trục d (H)
Lq   = 5.25e-3;  % Điện cảm trục q (H)
Psi  = 0.1827;   % Từ thông nam châm vĩnh cửu (Wb)
p    = 4;        % Số đôi cực
J    = 1.1e-3;   % Mô men quán tính (kg·m²)

% Phương trình điện áp dq (mô hình toán học)
% Vd = Rs*id + Ld*did/dt - omega_e*Lq*iq
% Vq = Rs*iq + Lq*diq/dt + omega_e*(Ld*id + Psi)

% Mô men điện từ
% Te = 1.5 * p * (Psi*iq + (Ld-Lq)*id*iq)

% Thiết kế PI vòng dòng điện
omega_c_i = 2*pi*500;   % Băng thông vòng dòng (rad/s)
Kp_i = omega_c_i * Ld;
Ki_i = omega_c_i * Rs;

% Thiết kế PI vòng tốc độ
omega_c_w = 2*pi*50;    % Băng thông vòng tốc độ (rad/s)
Kp_w = omega_c_w * J / (1.5 * p * Psi);
Ki_w = omega_c_w^2 * J / (1.5 * p * Psi * 10);
```

### 4.3 Biến Tần (Variable Frequency Drive – VFD)

#### Điều Chế Độ Rộng Xung SVPWM

```matlab
% Space Vector PWM
function [Ta, Tb, Tc] = svpwm(Valpha, Vbeta, Vdc, Ts)
    % Xác định sector
    Vref = Valpha + 1j*Vbeta;
    theta = angle(Vref);
    if theta < 0, theta = theta + 2*pi; end
    sector = floor(theta / (pi/3)) + 1;

    % Tính thời gian đóng cắt
    modIdx = abs(Vref) / (Vdc/sqrt(3));
    T1 = sqrt(3) * modIdx * Ts * sin(sector*pi/3 - theta);
    T2 = sqrt(3) * modIdx * Ts * sin(theta - (sector-1)*pi/3);
    T0 = Ts - T1 - T2;

    % Bảng tra sector để tính Ta, Tb, Tc
    switch sector
        case 1; Ta=(T1+T2+T0/2)/Ts; Tb=(T2+T0/2)/Ts; Tc=T0/2/Ts;
        case 2; Ta=(T1+T0/2)/Ts;    Tb=(T1+T2+T0/2)/Ts; Tc=T0/2/Ts;
        case 3; Ta=T0/2/Ts;         Tb=(T1+T2+T0/2)/Ts; Tc=(T2+T0/2)/Ts;
        case 4; Ta=T0/2/Ts;         Tb=(T1+T0/2)/Ts;    Tc=(T1+T2+T0/2)/Ts;
        case 5; Ta=(T2+T0/2)/Ts;    Tb=T0/2/Ts;         Tc=(T1+T2+T0/2)/Ts;
        case 6; Ta=(T1+T2+T0/2)/Ts; Tb=T0/2/Ts;         Tc=(T1+T0/2)/Ts;
    end
end
```

### 4.4 Điều Khiển Động Cơ Không Đồng Bộ (Induction Motor)

```matlab
% Tham số động cơ KĐB 3 pha
P_rated = 7500;     % Công suất định mức (W)
V_rated = 380;      % Điện áp định mức (V)
f_rated = 50;       % Tần số định mức (Hz)
Rs1     = 0.7384;   % Điện trở stator (Ω)
Rr1     = 0.7402;   % Điện trở rotor quy đổi (Ω)
Ls1     = 3e-3;     % Điện cảm tản stator (H)
Lr1     = 3e-3;     % Điện cảm tản rotor (H)
Lm      = 0.1241;   % Điện cảm từ hóa (H)
p       = 2;        % Số đôi cực

% Tốc độ đồng bộ và hệ số trượt định mức
n_s   = 120 * f_rated / (2*p);   % vg/ph
omega_s = 2*pi*f_rated / p;       % rad/s (điện)

% Điều khiển V/f (Scalar Control) cơ bản
V_f_ratio = V_rated / f_rated;    % ~7.6 V/Hz

% Tần số đặt → Điện áp đặt
f_cmd = 40;           % Hz
V_cmd = V_f_ratio * f_cmd;        % Duy trì từ thông
```

---

## 5. Quy Trình Thực Hiện Dự Án

### 5.1 Checklist Bắt Đầu Dự Án

```
□ 1. Xác định yêu cầu kỹ thuật (công suất, tốc độ, độ chính xác)
□ 2. Lựa chọn cấu trúc điều khiển (PID / FOC / DTC / MPC)
□ 3. Thu thập / tính toán tham số mô hình
□ 4. Xây dựng mô hình Simulink từng khối nhỏ
□ 5. Mô phỏng trạng thái xác lập → kiểm tra điện áp, dòng điện
□ 6. Mô phỏng đáp ứng động → kiểm tra quá độ, overshoot
□ 7. Chỉnh định bộ điều khiển (pidtune / optimization)
□ 8. Mô phỏng các tình huống lỗi (sụt áp, quá tải, ngắn mạch)
□ 9. Xuất kết quả → báo cáo / code nhúng
```

### 5.2 Cấu Trúc Thư Mục Dự Án

```
project_name/
├── models/
│   ├── main_model.slx          % Mô hình Simulink chính
│   ├── subsystems/             % Các subsystem con
│   └── reference_models/       % Mô hình tham chiếu
├── scripts/
│   ├── init_params.m           % Khởi tạo tham số
│   ├── run_simulation.m        % Chạy mô phỏng
│   └── plot_results.m          % Vẽ kết quả
├── data/
│   ├── measured_data/          % Dữ liệu thực đo
│   └── simulation_results/     % Kết quả mô phỏng
├── docs/
│   └── report.pdf              % Báo cáo kỹ thuật
└── README.md
```

### 5.3 Script Khởi Tạo Tham Số Chuẩn

```matlab
% init_params.m – Luôn chạy script này trước khi mở model
clear; clc;

%% ===== THÔNG SỐ HỆ THỐNG =====
Ts  = 1e-5;        % Bước mô phỏng (s) – bộ biến đổi: 1-10 µs
Tsim = 0.5;        % Thời gian mô phỏng (s)

%% ===== NGUỒN ĐIỆN =====
Vac  = 220;        % Điện áp AC pha (V, RMS)
Vdc  = 400;        % Điện áp DC bus (V)
fsrc = 50;         % Tần số nguồn (Hz)

%% ===== BỘ ĐIỀU KHIỂN =====
Kp = 10;  Ki = 100;  Kd = 0;   % PID vòng ngoài
Kpi = 50; Kii = 500;            % PI vòng dòng

%% ===== TẢI / ĐỘNG CƠ =====
TL = 10;           % Mô men tải (N·m)
n_ref = 1500;      % Tốc độ đặt (vg/ph)
omega_ref = n_ref * 2*pi/60;

fprintf('✔ Tham số đã nạp thành công.\n');
fprintf('  Ts = %.1f µs | Tsim = %.2f s\n', Ts*1e6, Tsim);
```

---

## 6. Toolbox Tham Khảo

### 6.1 Danh Sách Toolbox Theo Lĩnh Vực

| Lĩnh vực | Toolbox | Mục đích |
|---|---|---|
| **Hệ thống điện** | Simscape Electrical | Mô phỏng mạch điện, máy điện |
| | Simscape (Power Systems) | Lưới điện, bộ biến đổi |
| | Optimization Toolbox | Tối ưu tham số bộ điều khiển |
| **AIoT** | Deep Learning Toolbox | LSTM, CNN, Transfer Learning |
| | Statistics & ML Toolbox | SVM, Random Forest, Clustering |
| | MATLAB Support for Arduino | Giao tiếp phần cứng |
| | ThingSpeak | Nền tảng IoT cloud |
| **Truyền động điện** | Motor Control Blockset | FOC, SVPWM, pha điều chế |
| | Embedded Coder | Sinh code C/C++ cho nhúng |
| | Fixed-Point Designer | Tối ưu cho vi điều khiển |
| **Chung** | Control System Toolbox | Thiết kế PID, phân tích ổn định |
| | Signal Processing Toolbox | FFT, lọc nhiễu, phân tích phổ |

### 6.2 Câu Lệnh Kiểm Tra Toolbox

```matlab
% Kiểm tra toolbox đã cài đặt
ver

% Kiểm tra toolbox cụ thể
license('test', 'Distrib_Computing_Toolbox')
license('test', 'Neural_Network_Toolbox')
license('test', 'Power_System_Blocks')
```

---

## 7. Mẫu Code & Block Thường Dùng

### 7.1 Phép Biến Đổi Tọa Độ

```matlab
% abc → αβ (Clarke Transform)
function [Valpha, Vbeta] = clarke(Va, Vb, Vc)
    Valpha = (2/3) * (Va - 0.5*Vb - 0.5*Vc);
    Vbeta  = (2/3) * (sqrt(3)/2 * Vb - sqrt(3)/2 * Vc);
end

% αβ → dq (Park Transform)
function [Vd, Vq] = park(Valpha, Vbeta, theta)
    Vd =  Valpha * cos(theta) + Vbeta * sin(theta);
    Vq = -Valpha * sin(theta) + Vbeta * cos(theta);
end

% dq → αβ (Inverse Park)
function [Valpha, Vbeta] = ipark(Vd, Vq, theta)
    Valpha = Vd * cos(theta) - Vq * sin(theta);
    Vbeta  = Vd * sin(theta) + Vq * cos(theta);
end
```

### 7.2 Bộ Lọc Số

```matlab
% Bộ lọc thông thấp bậc 1 rời rạc
function y = lpf1(u, y_prev, alpha)
    % alpha = Ts / (Ts + T_filter)
    y = alpha * u + (1 - alpha) * y_prev;
end

% Bộ lọc trung bình động (Moving Average)
function y_avg = moving_avg(signal, window)
    y_avg = filter(ones(1,window)/window, 1, signal);
end

% FFT phân tích phổ
function plot_spectrum(signal, Fs)
    N   = length(signal);
    Y   = fft(signal);
    P2  = abs(Y/N);
    P1  = P2(1:N/2+1);
    P1(2:end-1) = 2*P1(2:end-1);
    f   = Fs * (0:(N/2)) / N;
    plot(f, P1);
    xlabel('Tần số (Hz)'); ylabel('|Y(f)|');
    title('Phổ tần số tín hiệu');
    xlim([0, Fs/2]);
end
```

### 7.3 Phân Tích Kết Quả Mô Phỏng

```matlab
% Đọc dữ liệu từ Scope/To Workspace
t     = simout.time;
speed = simout.signals.values(:,1);
torque = simout.signals.values(:,2);
current = simout.signals.values(:,3);

% Tính các chỉ tiêu động học
[peak_val, peak_idx] = max(speed);
overshoot   = (peak_val - n_ref) / n_ref * 100;
rise_idx    = find(speed >= 0.9 * n_ref, 1);
rise_time   = t(rise_idx);
settle_idx  = find(abs(speed - n_ref) > 0.02 * n_ref, 1, 'last');
settle_time = t(settle_idx);

fprintf('=== Chỉ Tiêu Điều Khiển ===\n');
fprintf('Độ vọt lố (overshoot): %.2f%%\n', overshoot);
fprintf('Thời gian tăng (rise time): %.4f s\n', rise_time);
fprintf('Thời gian xác lập (settling time): %.4f s\n', settle_time);

% Vẽ đồ thị tổng hợp
figure('Name', 'Kết Quả Mô Phỏng', 'NumberTitle', 'off');
subplot(3,1,1);
plot(t, speed, 'b-', t, ones(size(t))*n_ref, 'r--', 'LineWidth', 1.5);
legend('Tốc độ thực', 'Tốc độ đặt'); ylabel('Tốc độ (vg/ph)');

subplot(3,1,2);
plot(t, torque, 'g-', 'LineWidth', 1.5);
ylabel('Mô men (N·m)');

subplot(3,1,3);
plot(t, current, 'm-', 'LineWidth', 1.5);
ylabel('Dòng điện (A)'); xlabel('Thời gian (s)');
```

---

## 8. Lỗi Thường Gặp & Cách Xử Lý

| Lỗi | Nguyên nhân | Giải pháp |
|---|---|---|
| `Algebraic loop detected` | Vòng hồi tiếp không có trễ | Thêm block **Unit Delay** hoặc **Memory** |
| `Sample time mismatch` | Các block có bước mô phỏng khác nhau | Dùng **Rate Transition** block |
| `Solver failed to converge` | Bước mô phỏng quá lớn | Giảm `Max step size`, dùng `ode23tb` |
| `Division by zero` | Chia cho giá trị = 0 lúc khởi động | Thêm **Saturation** hoặc điều kiện `if abs(x) < eps` |
| Dao động không tắt | Kp quá lớn, thiếu Kd | Giảm Kp, tăng Kd, kiểm tra biên độ pha |
| Kết quả mô phỏng sai đơn vị | Nhầm radian/độ, Hz/rad·s⁻¹ | Kiểm tra lại toàn bộ khối chuyển đổi đơn vị |
| Code generation lỗi | Dùng block không hỗ trợ codegen | Thay bằng block từ **Simulink Standard Library** |
| Hardware không phản hồi | Sai cổng COM / baudrate | Kiểm tra Device Manager, dùng `serialportlist` |

### 8.1 Thiết Lập Solver Theo Loại Mô Hình

```
Mô hình liên tục (Continuous):     ode45 (mặc định) hoặc ode23tb
Mô hình rời rạc (Discrete-only):   Fixed-step, Ts = chu kỳ điều khiển
Mạch điện tử công suất:            ode23tb hoặc ode15s (stiff solver)
Real-time Hardware-in-the-Loop:    Fixed-step, Ts ≤ 50µs
```

---

## Tài Liệu Tham Khảo

- [MATLAB/Simulink Documentation](https://www.mathworks.com/help/)
- [Simscape Electrical – Getting Started](https://www.mathworks.com/help/physmod/spe/)
- [Motor Control Blockset](https://www.mathworks.com/help/mcb/)
- [Deep Learning Toolbox](https://www.mathworks.com/help/deeplearning/)
- [ThingSpeak IoT Platform](https://thingspeak.com/docs)

---

*Trợ lý này được tạo để hỗ trợ sinh viên và kỹ sư trong các dự án MATLAB/Simulink thuộc lĩnh vực kỹ thuật điện – điện tử.*
