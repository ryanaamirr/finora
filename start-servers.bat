@echo off
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d C:\Users\ZTECH\Documents\finora
start "FINORA Server" cmd /k "cd /d C:\Users\ZTECH\Documents\finora\server && "C:\Program Files\nodejs\npm.cmd" run dev"
start "FINORA Client" cmd /k "cd /d C:\Users\ZTECH\Documents\finora\client && "C:\Program Files\nodejs\npm.cmd" run dev"
