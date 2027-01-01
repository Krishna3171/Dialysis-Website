import { QRCodeSVG } from 'qrcode.react'
import Button from '../../../components/ui/Button.jsx'
import { isDemo } from '../../../services/backend.js'
import { formatPrice } from '../../../utils/formatPrice.js'
import { createUpiLink } from '../upi.js'
import styles from './UpiQr.module.css'

export default function UpiQr({ upiId, payeeName, amountInr, reference }) {
  const link = createUpiLink({ upiId, payeeName, amountInr, note: reference })
  const price = formatPrice(amountInr)

  return (
    <div className={styles.layout}>
      <QRCodeSVG
        className={styles.code}
        value={link}
        size={208}
        marginSize={4}
        title={`QR code to pay ${price} to ${payeeName}`}
      />
      <div className={styles.details}>
        {isDemo ? (
          <p>This is a demo code. Please don’t pay it.</p>
        ) : (
          <p>Scan with any UPI app. The amount is filled in for you.</p>
        )}
        <dl>
          <dt>Pay to</dt>
          <dd className={styles.value}>{payeeName}</dd>
          <dt>UPI ID</dt>
          <dd className={styles.value}>{upiId}</dd>
        </dl>
        {!isDemo && (
          <div className={styles.phoneOnly}>
            <Button variant="secondary" href={link}>
              Open a UPI app
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
