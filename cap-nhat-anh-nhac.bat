@echo off
rem ------------------------------------------------------------------
rem  Cap nhat danh sach anh + nhac cho trang Giang sinh.
rem  Chep anh / nhac vao thu muc "Anh va video" roi bam dup file nay.
rem ------------------------------------------------------------------
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0cong-cu\cap-nhat-anh-nhac.ps1"
echo.
pause
