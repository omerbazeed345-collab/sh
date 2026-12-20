/* ATELIER NŪR — Contact Form Handler */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var lang = AtelierApp.getLang();
    AtelierApp.notify(
      lang === 'ar'
        ? 'تم إرسال رسالتك بنجاح! سيتواصل معك فريق الأتيليه قريباً.'
        : 'Your message has been sent! Our atelier team will reply shortly.'
    );
    form.reset();
  });
});
