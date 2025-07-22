import Swal from 'sweetalert2';

export const alertSwal = (title, text = '', icon = 'info') => {
    return Swal.fire({
        title,
        text,
        icon,
        confirmButtonColor: '#007bff',
        confirmButtonText: 'ตกลง',
    });
};

export const confirmSwal = ({
    title = 'แน่ใจไหม?',
    text = '',
    icon = 'warning',
    confirmText = 'ตกลง',
    cancelText = 'ยกเลิก',
    confirmColor = '#007bff',
    cancelColor = '',
}) => {
    return Swal.fire({
        title,
        text,
        icon,
        showCancelButton: true,
        confirmButtonColor: confirmColor,
        confirmButtonText: confirmText,
        cancelButtonText: cancelText,
        reverseButtons: true,
    });
};
