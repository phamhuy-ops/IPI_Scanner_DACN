; Giao diện bộ cài: đen, trắng và cam theo màu dự án, tiếng Việt.
; Màn mở đầu và hoàn tất nền trắng chữ đen; phần đầu các màn còn lại được tô tối trong korVachCam.
!define MUI_BGCOLOR "FFFFFF"
!define MUI_TEXTCOLOR "111111"
!define MUI_CUSTOMFUNCTION_GUIINIT korVachCam

; Đổi đường kẻ xám dưới phần đầu (mã 1036) thành vạch cam dày hơn. MUI tự ẩn nó ở màn mở đầu và hoàn tất.
Function korVachCam
  GetDlgItem $0 $HWNDPARENT 1036
  System::Call 'user32::SetWindowLong(p r0, i -16, i 0x50000000)'
  System::Call 'user32::SetWindowPos(p r0, p 0, i 0, i 0, i 2000, i 5, i 0x16)'
  SetCtlColors $0 "EE6C3F" "EE6C3F"
  GetDlgItem $0 $HWNDPARENT 1034
  SetCtlColors $0 "" "0F0F0F"
  GetDlgItem $0 $HWNDPARENT 1037
  SetCtlColors $0 "EDEDED" "0F0F0F"
  GetDlgItem $0 $HWNDPARENT 1038
  SetCtlColors $0 "EDEDED" "0F0F0F"
FunctionEnd

!ifdef BUILD_UNINSTALLER
  !define MUI_CUSTOMFUNCTION_UNGUIINIT un.korVachCam
  Function un.korVachCam
    GetDlgItem $0 $HWNDPARENT 1036
    System::Call 'user32::SetWindowLong(p r0, i -16, i 0x50000000)'
    System::Call 'user32::SetWindowPos(p r0, p 0, i 0, i 0, i 2000, i 5, i 0x16)'
    SetCtlColors $0 "EE6C3F" "EE6C3F"
    GetDlgItem $0 $HWNDPARENT 1034
    SetCtlColors $0 "" "0F0F0F"
    GetDlgItem $0 $HWNDPARENT 1037
    SetCtlColors $0 "EDEDED" "0F0F0F"
    GetDlgItem $0 $HWNDPARENT 1038
    SetCtlColors $0 "EDEDED" "0F0F0F"
  FunctionEnd
!endif
; Luôn cài cho người đang dùng: bỏ màn hỏi "cài cho ai" (màn này chỉ có tiếng Anh).
!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend

!macro customWelcomePage
  BrandingText "Kora.i ${VERSION} · Made by Huydeyne"
  !define MUI_WELCOMEPAGE_TITLE "Chào mừng đến với Kora.i"
  !define MUI_WELCOMEPAGE_TEXT "Kiểm tra tài liệu trước khi đưa cho AI.$\r$\n$\r$\n•  Phát hiện lệnh ẩn$\r$\n•  Chỉ ra câu và vị trí$\r$\n•  Chạy trên máy của bạn$\r$\n$\r$\nMô hình (khoảng 2,5 GB) được tải ở lần mở đầu tiên.$\r$\n$\r$\nMã nguồn: github.com/phamhuy-ops/IPI_Scanner_DACN"
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW korChaoCapNhat
  !insertmacro MUI_PAGE_WELCOME
  ; Máy đã có Kora.i thì đổi lời màn mở đầu thành cập nhật / cài lại / hạ bản.
  ; Phiên bản cũ lấy từ DisplayVersion mà electron-builder ghi lúc cài (luôn cài cho người đang dùng nên đọc HKCU).
  !include WordFunc.nsh
  Var korBanCu
  Var korCapNhat
  Function korChaoCapNhat
    ReadRegStr $korBanCu HKCU "${UNINSTALL_REGISTRY_KEY}" DisplayVersion
    ${if} $korBanCu == ""
      Return
    ${endif}
    ${VersionCompare} "$korBanCu" "${VERSION}" $0
    ${if} $0 == 2
      StrCpy $korCapNhat "1"
      SendMessage $mui.WelcomePage.Title 0x000C 0 "STR:Cập nhật Kora.i"
      SendMessage $mui.WelcomePage.Text 0x000C 0 "STR:Máy đã có Kora.i $korBanCu. Bộ cài sẽ cập nhật lên bản ${VERSION}.$\r$\n$\r$\n•  Giữ nguyên mô hình AI đã tải$\r$\n•  Giữ nguyên lịch sử quét$\r$\n$\r$\nKhông cần gỡ bản cũ trước. Hãy đóng Kora.i nếu đang mở."
    ${elseif} $0 == 0
      SendMessage $mui.WelcomePage.Title 0x000C 0 "STR:Cài lại Kora.i"
      SendMessage $mui.WelcomePage.Text 0x000C 0 "STR:Máy đã có Kora.i ${VERSION}, đúng bản của bộ cài này.$\r$\n$\r$\nTiếp tục để cài lại. Mô hình AI và lịch sử quét được giữ nguyên."
    ${else}
      SendMessage $mui.WelcomePage.Title 0x000C 0 "STR:Cài bản cũ hơn"
      SendMessage $mui.WelcomePage.Text 0x000C 0 "STR:Máy đang có Kora.i $korBanCu, mới hơn bản ${VERSION} của bộ cài này.$\r$\n$\r$\nNếu tiếp tục, ứng dụng sẽ quay về bản ${VERSION}. Mô hình AI và lịch sử quét được giữ nguyên."
    ${endif}
  FunctionEnd
  ; Lời của màn chọn thư mục (màn kế tiếp).
  !define MUI_PAGE_HEADER_SUBTEXT "Kora.i ${VERSION} · Phát hiện lệnh ẩn trong tài liệu"
  !define MUI_DIRECTORYPAGE_TEXT_TOP "Kora.i sẽ cài vào thư mục bên dưới. Bấm Duyệt nếu muốn đổi.$\r$\n$\r$\n•  Cài cho riêng bạn, không cần quyền quản trị$\r$\n•  Mô hình AI được tải ở lần mở đầu tiên$\r$\n$\r$\nMã nguồn: github.com/phamhuy-ops/IPI_Scanner_DACN"
!macroend

; Màn đang cài: thanh tiến độ màu cam, bên dưới là ba thẻ bước. Mỗi bước chỉ được đánh dấu khi
; bộ cài thật sự đi qua mốc đó (customFiles_x64: chép xong tệp; customInstall: tạo xong lối tắt).
; Mỗi thẻ gồm vạch màu (20xx), tên bước (21xx) và trạng thái (22xx).
!macro korChu MA CHU MAU
  GetDlgItem $1 $0 ${MA}
  SendMessage $1 0x000C 0 "STR:${CHU}"
  SetCtlColors $1 "${MAU}" "FFFFFF"
  System::Call 'user32::InvalidateRect(p r1, p 0, i 1)'
!macroend

!macro korThe SO TEN TRANGTHAI MAU
  GetDlgItem $1 $0 200${SO}
  SetCtlColors $1 "${MAU}" "${MAU}"
  System::Call 'user32::InvalidateRect(p r1, p 0, i 1)'
  !insertmacro korChu 210${SO} "${TEN}" "111111"
  !insertmacro korChu 220${SO} "${TRANGTHAI}   " "${MAU}"
!macroend

!macro korBuoc TRANGTHAI T1 C1 T2 C2 T3 C3
  Push $0
  Push $1
  FindWindow $0 "#32770" "" $HWNDPARENT
  GetDlgItem $1 $0 1006
  SendMessage $1 0x000C 0 "STR:${TRANGTHAI}"
  !insertmacro korThe 1 "   Giải nén và chép tệp ứng dụng" "${T1}" "${C1}"
  !insertmacro korThe 2 "   Tạo lối tắt và ghi thông tin gỡ cài đặt" "${T2}" "${C2}"
  !insertmacro korThe 3 "   Hoàn tất" "${T3}" "${C3}"
  Pop $1
  Pop $0
!macroend

!macro customFiles_x64
  !insertmacro korBuoc "Bước 2/3 · Đang tạo lối tắt…" "✓ Xong" "1E7B34" "Đang làm" "C2461C" "Chờ" "9A9A9A"
!macroend

!macro customInstall
  !insertmacro korBuoc "Bước 3/3 · Đang hoàn tất…" "✓ Xong" "1E7B34" "✓ Xong" "1E7B34" "Đang làm" "C2461C"
!macroend

; Một ô chữ trắng tại (X, $R2), rộng W, cao $R3. 0x200: canh giữa theo chiều dọc.
!macro korO MA KIEU X W
  System::Call 'user32::CreateWindowEx(i 0, t "STATIC", t "", i ${KIEU}, i ${X}, i R2, i ${W}, i R3, p r0, p ${MA}, p 0, p 0) p .r4'
  SendMessage $4 0x0030 $5 1
!macroend

!macro korTaoThe SO
  !insertmacro korO 200${SO} 0x50000000 R0 R4
  IntOp $6 $R0 + $R4
  !insertmacro korO 210${SO} 0x50000200 r6 R5
  SendMessage $4 0x000C 0 "STR:"
  IntOp $6 $6 + $R5
  !insertmacro korO 220${SO} 0x50000202 r6 R6
  IntOp $R2 $R2 + $R3
  IntOp $R2 $R2 + $R7
!macroend

; Tô thanh tiến độ và dựng ba thẻ trống.
!macro korDungThe
    FindWindow $0 "#32770" "" $HWNDPARENT
    GetDlgItem $1 $0 1004
    ; Tắt kiểu mặc định của Windows thì mới đổi được màu (COLORREF viết theo thứ tự xanh-lục-đỏ).
    System::Call 'uxtheme::SetWindowTheme(p r1, w " ", w " ")'
    SendMessage $1 0x409 0 0x3F6CEE
    SendMessage $1 0x2001 0 0xDCDCDC
    ; Lấy vị trí thanh tiến độ để xếp thẻ thẳng lề và đúng tỷ lệ ở mọi mức phóng màn hình.
    System::Call '*(i, i, i, i) p .r2'
    System::Call 'user32::GetWindowRect(p r1, p r2)'
    System::Call 'user32::MapWindowPoints(p 0, p r0, p r2, i 2)'
    System::Call '*$2(i .R0, i .R2, i .R1, i .R3)'
    System::Free $2
    IntOp $7 $R3 - $R2    ; chiều cao thanh, dùng làm đơn vị
    IntOp $R2 $R3 + $7    ; mép trên thẻ đầu
    IntOp $R1 $R1 - $R0   ; chiều rộng thanh
    IntOp $R3 $7 * 27
    IntOp $R3 $R3 / 10    ; chiều cao thẻ
    IntOp $R7 $7 / 2      ; khoảng cách giữa hai thẻ
    IntOp $R4 $7 / 3      ; rộng vạch màu
    IntOp $R6 $7 * 6      ; rộng ô trạng thái
    IntOp $R5 $R1 - $R4
    IntOp $R5 $R5 - $R6   ; rộng ô tên bước
    IntOp $8 $7 * -4
    IntOp $8 $8 / 5     ; cỡ chữ trong thẻ
    System::Call 'gdi32::CreateFont(i r8, i 0, i 0, i 0, i 400, i 0, i 0, i 0, i 1, i 0, i 0, i 5, i 0, t "Segoe UI") p .r5'
    !insertmacro korTaoThe 1
    !insertmacro korTaoThe 2
    !insertmacro korTaoThe 3
!macroend

!macro customPageAfterChangeDir
  !define MUI_PAGE_HEADER_TEXT "Đang cài đặt Kora.i"
  !define MUI_PAGE_HEADER_SUBTEXT "Mẹo: chưa phát hiện không có nghĩa là an toàn."
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW korThanhCam
  Function korThanhCam
    !insertmacro korDungThe
    !insertmacro korBuoc "Bước 1/3 · Đang chép tệp, việc này có thể mất vài phút." "Đang làm" "C2461C" "Chờ" "9A9A9A" "Chờ" "9A9A9A"
  FunctionEnd
!macroend

!macro customFinishPage
  Function StartApp
    ${if} ${isUpdated}
      StrCpy $1 "--updated"
    ${else}
      StrCpy $1 ""
    ${endif}
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" "$1"
  FunctionEnd

  !define MUI_FINISHPAGE_TITLE "Đã cài xong Kora.i"
  !define MUI_FINISHPAGE_TEXT "Mở ứng dụng và bấm $\"Tải mô hình$\" để bắt đầu quét.$\r$\nNếu máy đã có mô hình thì quét được ngay.$\r$\n$\r$\nMade by Huydeyne"
  !define MUI_FINISHPAGE_RUN
  !define MUI_FINISHPAGE_RUN_TEXT "Mở Kora.i ngay"
  !define MUI_FINISHPAGE_RUN_FUNCTION "StartApp"
  !define MUI_FINISHPAGE_LINK "github.com/phamhuy-ops/IPI_Scanner_DACN"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://github.com/phamhuy-ops/IPI_Scanner_DACN"
  !define MUI_FINISHPAGE_LINK_COLOR "EE6C3F"
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW korChuSang
  !insertmacro MUI_PAGE_FINISH

  ; Phải viết sau dòng trên, vì lúc đó biến của màn hoàn tất mới được khai báo.
  ; Ô đánh dấu theo kiểu Windows không nhận màu nền, nên tắt kiểu đó để nền trùng với trang.
  Function korChuSang
    ${if} $korCapNhat == "1"
      SendMessage $mui.FinishPage.Title 0x000C 0 "STR:Đã cập nhật Kora.i lên ${VERSION}"
    ${endif}
    System::Call 'uxtheme::SetWindowTheme(p $mui.FinishPage.Run, w " ", w " ")'
    SetCtlColors $mui.FinishPage.Run "111111" "FFFFFF"
  FunctionEnd
!macroend

; Màn đang gỡ: cùng kiểu thẻ với màn đang cài. Bộ gỡ chỉ cho biết lúc bắt đầu và lúc xong.
; Trang "cài cho ai" (vốn đã ẩn) đứng trước màn này sẽ lấy mất hàm SHOW, nên bỏ hẳn trang đó
; khỏi bộ gỡ bằng cách tạm khai báo INSTALL_MODE_PER_ALL_USERS; customUninstallPage gỡ khai báo ngay sau.
; Chế độ cài cho riêng người dùng vẫn được initMultiUser chọn trong un.onInit.
!macro customUnWelcomePage
  ; Ô "Xóa cả mô hình AI", đánh dấu sẵn. Chỉ ghi "1" vào korGiuMoHinh khi người dùng bỏ dấu,
  ; nên gỡ ở chế độ im lặng (không qua màn này) vẫn xóa mô hình.
  Var korOXoa
  Var korGiuMoHinh
  !define MUI_WELCOMEPAGE_TITLE "Gỡ bỏ Kora.i"
  !define MUI_WELCOMEPAGE_TEXT "Ứng dụng và lối tắt sẽ được gỡ khỏi máy. Lịch sử quét được giữ lại.$\r$\n$\r$\nHãy đóng Kora.i trước khi tiếp tục."
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW un.korHienOXoa
  !define MUI_PAGE_CUSTOMFUNCTION_LEAVE un.korDocOXoa
  Function un.korHienOXoa
    ${NSD_CreateCheckbox} 120u 110u 200u 12u "Xóa cả mô hình AI Qwen3 (khoảng 2,5 GB)"
    Pop $korOXoa
    ; Khung chữ của màn này phủ cả phần dưới, phải đưa ô lên trên cùng.
    System::Call 'user32::SetWindowPos(p $korOXoa, p 0, i 0, i 0, i 0, i 0, i 0x3)'
    ; Tắt kiểu Windows thì ô đánh dấu mới nhận được nền trắng.
    System::Call 'uxtheme::SetWindowTheme(p $korOXoa, w " ", w " ")'
    SetCtlColors $korOXoa "111111" "FFFFFF"
    ${if} $korGiuMoHinh != "1"
      ${NSD_Check} $korOXoa
    ${endif}
  FunctionEnd
  Function un.korDocOXoa
    ${NSD_GetState} $korOXoa $0
    ${if} $0 == ${BST_CHECKED}
      StrCpy $korGiuMoHinh ""
    ${else}
      StrCpy $korGiuMoHinh "1"
    ${endif}
  FunctionEnd
  !insertmacro MUI_UNPAGE_WELCOME
  !define INSTALL_MODE_PER_ALL_USERS
  !define MUI_PAGE_HEADER_TEXT "Đang gỡ bỏ Kora.i"
  !define MUI_PAGE_HEADER_SUBTEXT "Tệp ứng dụng và lối tắt sẽ được xóa."
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW un.korThanhCam
  Function un.korThanhCam
    ; Các biến này chỉ trang "cài cho ai" dùng; bỏ trang đó rồi thì phải nhắc tới, nếu không NSIS báo lỗi.
    StrCpy $HasTwoAvailableOptions 0
    StrCpy $RadioButtonLabel1 ""
    StrCpy $isForceMachineInstall 0
    StrCpy $isForceCurrentInstall 0
    !insertmacro korDungThe
    GetDlgItem $1 $0 1006
    SendMessage $1 0x000C 0 "STR:Đang gỡ Kora.i, vui lòng chờ một chút."
    !insertmacro korThe 1 "   Xóa mô hình AI Qwen3" "Đang làm" "C2461C"
    !insertmacro korThe 2 "   Gỡ tệp ứng dụng và lối tắt" "Chờ" "9A9A9A"
    !insertmacro korThe 3 "   Dữ liệu ứng dụng (lịch sử quét)" "Giữ lại" "1E7B34"
  FunctionEnd
!macroend

; Xóa mô hình Qwen3 trước khi gỡ tệp (còn cần ollama.exe đóng kèm). Bỏ qua khi đang cập nhật:
; bộ cài mới chạy bộ gỡ cũ kèm --updated, lúc đó phải giữ mô hình.
!macro customUnInstall
  ${ifNot} ${isUpdated}
    ${if} $korGiuMoHinh == "1"
      FindWindow $0 "#32770" "" $HWNDPARENT
      !insertmacro korThe 1 "   Xóa mô hình AI Qwen3" "Giữ lại" "1E7B34"
    ${else}
      InitPluginsDir
      File "/oname=$PLUGINSDIR\go-mo-hinh.ps1" "${BUILD_RESOURCES_DIR}\go-mo-hinh.ps1"
      nsExec::Exec 'powershell -NoProfile -ExecutionPolicy Bypass -File "$PLUGINSDIR\go-mo-hinh.ps1" -Ollama "$INSTDIR\resources\ollama\ollama.exe"'
      Pop $R8
      FindWindow $0 "#32770" "" $HWNDPARENT
      ${if} $R8 == 0
        !insertmacro korThe 1 "   Xóa mô hình AI Qwen3" "✓ Xong" "1E7B34"
      ${else}
        !insertmacro korThe 1 "   Xóa mô hình AI Qwen3" "Chưa xóa được" "C2461C"
      ${endif}
    ${endif}
    !insertmacro korThe 2 "   Gỡ tệp ứng dụng và lối tắt" "Đang làm" "C2461C"
  ${endif}
!macroend

; Lời ở màn hoàn tất gỡ bỏ. Macro này được chèn ngay trước màn đó.
!macro customUninstallPage
  !undef INSTALL_MODE_PER_ALL_USERS
  !define MUI_FINISHPAGE_TEXT "Kora.i đã được gỡ bỏ khỏi máy tính của bạn.$\r$\n$\r$\nCảm ơn bạn đã tin tưởng và sử dụng Kora.i.$\r$\nHy vọng sẽ gặp lại bạn!"
  !define MUI_FINISHPAGE_LINK "github.com/phamhuy-ops/IPI_Scanner_DACN"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://github.com/phamhuy-ops/IPI_Scanner_DACN"
  !define MUI_FINISHPAGE_LINK_COLOR "EE6C3F"
!macroend
