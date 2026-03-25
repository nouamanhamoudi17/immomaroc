<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8" />
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #f5f7fa; margin: 0; padding: 0; }
  .wrapper { max-width: 600px; margin: 30px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .header  { background: linear-gradient(135deg, #1B7A3E, #1565C0); padding: 36px 32px; text-align: center; }
  .header h1 { color: #fff; margin: 0; font-size: 26px; }
  .body    { padding: 32px; color: #374151; line-height: 1.6; }
  .btn     { display: inline-block; background: #1B7A3E; color: #fff; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600; margin: 16px 0; }
  .footer  { background: #1a202c; color: #9ca3af; text-align: center; padding: 20px; font-size: 13px; }
  .footer a { color: #F4A826; text-decoration: none; }
</style>
</head>
<body>
<div class="wrapper">
  <div class="header">
    <h1>🏠 ImmoMaroc</h1>
  </div>
  <div class="body">
    <p>Bonjour <strong>{{ $recipient->name }}</strong>,</p>
    <div>{!! nl2br(e($body)) !!}</div>
    <br/>
    <a href="{{ config('app.frontend_url') }}" class="btn">Visiter ImmoMaroc →</a>
  </div>
  <div class="footer">
    <p>© {{ date('Y') }} ImmoMaroc · <a href="{{ config('app.frontend_url') }}">immomaroc.ma</a></p>
    <p>Vous recevez cet email car vous êtes inscrit sur ImmoMaroc.</p>
  </div>
</div>
</body>
</html>
