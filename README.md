# 自动签到工具

支持轻书架、Archive Bot、ESJ Zone、WorkBuddy、中国移动云盘、芯幻、NeoSekai 每日自动签到。


## 使用方法

### 1. Fork 本仓库

点击右上角 **Fork** 按钮，将仓库复制到你的 GitHub 账号下。

### 2. 配置 Secrets

进入你 Fork 的仓库，点击 **Settings → Secrets and variables → Actions → New repository secret**，添加以下 Secrets：

#### 轻书架签到配置

| Secret 名称 | 说明 |
|-------------|------|
| `LNS_EMAIL` | 轻书架登录邮箱 |
| `LNS_PASSWORD` | 轻书架登录密码 |

#### Archive Bot 签到配置

| Secret 名称 | 说明 |
|-------------|------|
| `ARCHIVE_BOT` | 协议<br>API 地址<br>API Key |

示例：

```
ehArBot
https://eh-arc-api.mhdy.icu
xxxx-xxxx-xxxx
```

#### ESJ Zone 配置

| Secret 名称 | 说明 |
|-------------|------|
| `ESJ_USERNAME` | ESJ 论坛账号邮箱 |
| `ESJ_PASSWORD` | ESJ 论坛密码 |

#### WorkBuddy 签到配置

| Secret 名称 |
|-------------|
| `WORKBUDDY_AUTH` |

#### 中国移动云盘 签到配置

| Secret 名称 |
|-------------|
| `CLOUD139_AUTH` |

#### 芯幻 签到配置

| Secret 名称 | 说明 |
|-------------|------|
| `XHCYV_USERNAME` | 芯幻用户名或邮箱 |
| `XHCYV_PASSWORD` | 芯幻密码 |

#### NeoSekai 签到配置

| Secret 名称 | 说明 |
|-------------|------|
| `NEOSEKAI_USERNAME` | NeoSekai 用户名 |
| `NEOSEKAI_PASSWORD` | NeoSekai 密码 |


### 3. 手动触发测试

配置完成后，可以手动触发工作流测试：

1. 进入仓库的 **Actions** 页面
2. 选择相应的签到工作流
3. 点击 **Run workflow** 按钮
