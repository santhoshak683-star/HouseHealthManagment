@echo off
set PATH=C:\Program Files\Git\cmd;%PATH%
git init
git config user.name "santhoshak683-star"
git config user.email "santhoshak683-star@users.noreply.github.com"
git add .
git commit -m "first commit"
git branch -M main
git remote remove origin 2>nul
git remote add origin https://github.com/santhoshak683-star/HouseHealthManagment.git
git push -u origin main
