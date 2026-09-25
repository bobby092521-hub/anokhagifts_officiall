"""Write cleaned CMS page HTML bodies (no full document chrome)."""
from pathlib import Path

OUT = Path(r"G:\anokhagift\content\cms-pages")
OUT.mkdir(parents=True, exist_ok=True)

SUPPORT = "anokhagifts1@gmail.com"
PHONE = "+918750416130"
META = "A brand of Rising Bharat Technology · Effective 19 September 2026"


def page(*sections: str) -> str:
    parts = [f'<p class="cms-meta">{META}</p>', *sections]
    return "\n".join(parts).strip() + "\n"


def section(title: str, *paras: str) -> str:
    body = "\n".join(paras)
    return f"<section>\n<h2>{title}</h2>\n{body}\n</section>"


def p(text: str) -> str:
    return f"<p>{text}</p>"


def contact(*lines: str) -> str:
    return '<p class="cms-contact">' + "\n".join(lines) + "</p>"


privacy = page(
    section(
        "1. About this policy",
        p(
            'This Privacy Policy explains how Rising Bharat Technology, operating the AnokhaGift brand ("AnokhaGift", "we", "us" or "our"), collects, uses, stores, shares and protects personal data when you visit anokhagift.com, create an account, place an order, upload photographs or other content, contact us, or otherwise use our services. It applies from 19 September 2026.'
        ),
        p(
            "By using the website or providing information to us, you acknowledge this policy. Where consent is required by applicable law, we will request it separately and you may withdraw it as described below."
        ),
    ),
    section(
        "2. Information we collect",
        p(
            "Account and contact information, such as your name, email address, mobile number, password or one-time-password records."
        ),
        p(
            "Order and delivery information, including billing and shipping addresses, recipient details, gift messages, product choices, invoices, order history and support communications."
        ),
        p(
            "Personalisation content, including photographs, artwork, names, text, dates and other files you choose to upload. These files may contain personal data about you or other people."
        ),
        p(
            "Payment-related information. Payments may be processed by Razorpay or another displayed payment provider. We generally receive transaction identifiers, payment status and limited payment metadata, not your full card or UPI credentials."
        ),
        p(
            "Device and usage information, such as IP address, browser, device identifiers, cookie data, pages visited, referring URLs and approximate location derived from IP address."
        ),
        p(
            "Information you provide through reviews, surveys, promotions, appointment requests, WhatsApp, email, telephone or social media."
        ),
    ),
    section(
        "3. How we use information",
        p(
            "To create accounts, process payments, personalise and manufacture products, deliver orders, issue invoices, handle cancellations, replacements and refunds, and provide customer support."
        ),
        p(
            "To verify uploaded content and order instructions, detect fraud, secure accounts, prevent misuse, keep audit records and comply with law."
        ),
        p(
            "To improve the website, products, personalisation previews, delivery experience and customer service."
        ),
        p(
            "To send service communications about orders, payments, production, shipping, account security, appointments and policy changes."
        ),
        p(
            "To send offers or marketing only where permitted. You may opt out through the unsubscribe link or by contacting us; transactional messages may continue."
        ),
    ),
    section(
        "4. Uploaded photographs and personalisation files",
        p(
            "You retain ownership of content you upload. You give us and our production partners a limited, non-exclusive permission to store, reproduce, crop, resize, colour-correct and otherwise process that content only as needed to preview, produce, quality-check, deliver and support your order."
        ),
        p(
            "We will not use private customer photographs in advertising or public samples without separate permission. You must have the rights and permissions necessary to submit the content, including consent from identifiable people where required."
        ),
        p(
            "We may refuse or remove content that is illegal, infringing, abusive, sexually exploitative, hateful, deceptive or otherwise unsafe. Personalisation files may be retained for a limited period for order fulfilment, dispute handling, reorders where offered, security and legal compliance, and then deleted or anonymised according to our retention process."
        ),
    ),
    section(
        "5. Cookies and analytics",
        p(
            "We use essential cookies for login, security, carts and checkout. With your choices where required, we may also use analytics, preference and advertising technologies to understand performance and personalise communications. You can manage cookies through the website banner and browser settings, although disabling essential cookies may prevent parts of the site from working."
        ),
    ),
    section(
        "6. When we share information",
        p(
            "We may share only the information reasonably necessary with payment processors, hosting and cloud providers, production and printing vendors, shipping and logistics partners, email/SMS/WhatsApp providers, analytics or security vendors, professional advisers and government authorities where legally required."
        ),
        p(
            "Service providers must process information for authorised purposes and under appropriate confidentiality and security obligations. We do not sell or rent personal data for third-party marketing. If the business is reorganised, merged or transferred, information may move with the business subject to applicable safeguards."
        ),
    ),
    section(
        "7. Storage, transfers and security",
        p(
            "Information may be processed in India or other locations used by our service providers, subject to applicable legal requirements. We use reasonable administrative, technical and physical safeguards, including access controls and secure transmission where appropriate. No internet or storage system is completely secure, so we cannot promise absolute security."
        ),
    ),
    section(
        "8. Retention",
        p(
            "We keep information only as long as reasonably required for the purposes described here, including order fulfilment, warranty and support, accounting and tax records, fraud prevention, dispute resolution and legal obligations. Retention periods vary by record type. We delete, anonymise or securely isolate information when it is no longer required."
        ),
    ),
    section(
        "9. Your choices and rights",
        p(
            "Subject to applicable law, you may ask for access to or correction, updating, erasure or withdrawal of consent for personal data, and may raise a grievance. We may verify your identity and may retain information where law or legitimate record-keeping requires it. To submit a request, contact the privacy address below from your registered email or provide sufficient order/account details."
        ),
    ),
    section(
        "10. Children",
        p(
            "The website is intended for people who can lawfully enter into a contract. A parent or lawful guardian should place orders involving a child and must have authority to upload the child's photograph or other personal data."
        ),
    ),
    section(
        "11. Third-party links and policy updates",
        p(
            "Third-party websites and services have their own privacy practices. We are not responsible for their content or policies. We may update this policy and will publish the revised effective date. Material changes may also be communicated through the website or registered contact details where appropriate."
        ),
    ),
    section(
        "12. Contact and grievance redressal",
        contact(
            "Data fiduciary/business: Rising Bharat Technology, operating the AnokhaGift brand",
            "Website: https://anokhagift.com",
            "Grievance Officer: Sanjay Kumar",
            f"Email: {SUPPORT}",
            f"Phone: {PHONE}",
            "Address: Najafgarh, New Delhi - 110043",
            "Support hours: Monday to Saturday, 10:00 AM to 7:00 PM IST",
        ),
    ),
)

terms = page(
    section(
        "1. Acceptance and business identity",
        p(
            "These Terms and Conditions govern anokhagift.com and orders placed with AnokhaGift, a brand operated by Rising Bharat Technology. They apply from 19 September 2026. By browsing the website, creating an account or placing an order, you agree to these Terms, our Privacy Policy, Shipping Policy and Return, Replacement and Refund Policy."
        ),
        p(
            "You must be legally competent to contract under applicable law. If you act for another person or organisation, you confirm that you have authority to bind them."
        ),
    ),
    section(
        "2. Accounts and customer information",
        p(
            "You must provide accurate, current and complete information and protect your login credentials. You are responsible for activity performed through your account unless you promptly report unauthorised access. We may suspend access where we reasonably suspect fraud, abuse, inaccurate information or a security risk."
        ),
    ),
    section(
        "3. Products, previews and personalisation",
        p(
            "Product photographs and digital previews are illustrative. Screen settings, material texture, printing, engraving, cropping, handmade processes and manufacturing tolerances can cause reasonable variations in colour, placement, size or finish."
        ),
        p(
            "You are responsible for reviewing spelling, names, dates, image quality, cropping, size, quantity, delivery address and other choices before confirming an order. A preview is an approximation and not a colour-accurate production proof unless we expressly say otherwise."
        ),
        p(
            "We may contact you if an uploaded file is unusable. If you do not respond within a reasonable period, the order may be delayed, cancelled or produced using the instructions available, depending on the circumstances communicated to you."
        ),
    ),
    section(
        "4. Customer content and permissions",
        p(
            "You retain ownership of photographs, artwork, text and other content you submit. You grant us a limited, non-exclusive licence to process it solely to preview, produce, quality-check, deliver and support your order."
        ),
        p(
            "You confirm that you own the content or have all required rights and consents; it does not violate privacy, publicity, copyright, trademark or other rights; and it is not unlawful, harmful, obscene, hateful, deceptive or exploitative. We may reject content or cancel an affected order. If we cancel solely because we cannot lawfully or safely produce it, we will refund the amount paid for the unfulfilled item, subject to lawful deductions disclosed before refund."
        ),
        p("We will not use personal photographs for public marketing without separate permission."),
    ),
    section(
        "5. Orders and acceptance",
        p(
            "Your order is an offer to buy. An automated acknowledgement or payment confirmation does not by itself mean that we have accepted the order. Acceptance occurs when we confirm production or dispatch. We may limit quantities or cancel for stock issues, pricing or technical errors, suspected fraud, inability to fulfil personalisation, serviceability limits or legal reasons."
        ),
        p(
            "If we cancel an order after payment, we will initiate the applicable refund to the original payment method, except for any separately agreed non-refundable work already completed where permitted by law."
        ),
    ),
    section(
        "6. Prices, taxes, coupons and payments",
        p(
            "Displayed prices, shipping charges, taxes and discounts are shown at checkout and may change before an order is placed. Obvious pricing or listing errors may be corrected, and we will seek your approval before charging a higher corrected amount."
        ),
        p(
            "Payments may be processed through Razorpay and other displayed methods. You confirm that you are authorised to use the selected payment method. Payment approval, reversals and settlement timing may depend on your bank or payment provider."
        ),
        p(
            "Coupons may have separate eligibility, minimum value, expiry, product and usage restrictions. Unless stated otherwise, coupons cannot be exchanged for cash or combined."
        ),
    ),
    section(
        "7. Cancellation and changes",
        p(
            "Contact us immediately if you need a change or cancellation. Non-personalised items may be cancelled before dispatch where the order status permits. Personalised or made-to-order items may be changed or cancelled only before design, printing, engraving, cutting or production begins. Once production begins, cancellation or changes may not be possible because the item cannot ordinarily be resold."
        ),
    ),
    section(
        "8. Shipping, delivery and risk",
        p(
            "Production and delivery estimates are not guaranteed. Delays may result from customisation approval, courier operations, remote-area service, weather, public holidays, force majeure, incorrect addresses or customer unavailability."
        ),
        p(
            "You must provide a complete serviceable address and reachable phone number. Additional shipping or return-to-origin costs caused by an incorrect address, refusal or repeated failed delivery may be charged before redelivery."
        ),
        p(
            "Please inspect the package promptly and follow the evidence and reporting process in our Return, Replacement and Refund Policy. Nothing in these Terms excludes rights that cannot lawfully be excluded."
        ),
    ),
    section(
        "9. Returns, replacements and refunds",
        p(
            "Eligibility, exclusions, reporting windows, evidence requirements and refund timing are set out in our Return, Replacement and Refund Policy, which forms part of these Terms. Personalised products are generally not returnable for change of mind, but remedies remain available for verified damage, manufacturing defects, missing items or incorrect products."
        ),
    ),
    section(
        "10. Reviews and communications",
        p(
            "Reviews and feedback must be genuine and lawful. You grant us permission to display submitted reviews and non-private feedback with reasonable formatting. We may moderate content that violates law or platform rules."
        ),
        p(
            "You consent to order-related contact by email, SMS, phone or WhatsApp using the details provided. Promotional communications are governed by your preferences and applicable law."
        ),
    ),
    section(
        "11. Website and intellectual property",
        p(
            "The website, branding, layouts, product descriptions, graphics, software and AnokhaGift materials are owned by or licensed to Rising Bharat Technology and are protected by applicable intellectual-property laws. You may use the website for personal shopping only and may not scrape, reverse engineer, copy, republish, interfere with or exploit it without written permission."
        ),
    ),
    section(
        "12. Prohibited use",
        p(
            "You must not use the website or products for fraud, unlawful activity, infringement, harassment, malicious code, automated abuse, unauthorised access or interference with services. We may block activity, preserve evidence and cooperate with lawful investigations."
        ),
    ),
    section(
        "13. Warranties and liability",
        p(
            "We provide products and services with reasonable care and skill. To the maximum extent permitted by law, we do not guarantee uninterrupted website access or that every non-material product variation will match a screen preview exactly."
        ),
        p(
            "We are not liable for indirect or consequential loss that was not reasonably foreseeable. Where liability may lawfully be limited, our aggregate liability relating to an order will not exceed the amount paid for the affected product. These limits do not apply where prohibited by law, including liability that cannot be excluded under consumer law."
        ),
    ),
    section(
        "14. Indemnity",
        p(
            "To the extent permitted by law, you agree to compensate Rising Bharat Technology for third-party claims and reasonable costs arising from content you submit, your infringement of another person's rights, unlawful use of the website or material breach of these Terms. This does not apply to loss caused by our own breach or negligence."
        ),
    ),
    section(
        "15. Force majeure",
        p(
            "Neither party is responsible for delay caused by events reasonably beyond its control, such as natural disasters, epidemic restrictions, strikes, transport disruption, government action, network failure or civil disturbance. We will take reasonable steps to reduce the impact and communicate material delays."
        ),
    ),
    section(
        "16. Governing law and disputes",
        p(
            "These Terms are governed by the laws of India. The parties should first attempt good-faith resolution through customer support and grievance redressal. Subject to mandatory consumer rights and applicable jurisdiction rules, courts at New Delhi, Delhi will have jurisdiction."
        ),
    ),
    section(
        "17. Changes, severability and contact",
        contact(
            "We may update these Terms prospectively by posting a revised effective date. If any provision is unenforceable, the remaining provisions continue. A failure to enforce a provision is not a waiver.",
            "Business: Rising Bharat Technology, operating AnokhaGift",
            "GSTIN: 07ABCFR6555N1ZM",
            f"Email: {SUPPORT}",
            f"Phone: {PHONE}",
            "Address: Najafgarh, New Delhi - 110043",
        ),
    ),
)

returns = page(
    section(
        "1. Policy overview",
        p(
            "We want your order to arrive as approved and in good condition. This policy applies from 19 September 2026. Because many AnokhaGift products are personalised or made to order, eligibility depends on the reason for the request and the product type."
        ),
    ),
    section(
        "2. Eligible problems",
        p(
            "Contact us if the item arrives damaged, has a manufacturing defect, is materially different from the confirmed specification, is the wrong product, has a missing paid component, or is lost in transit after courier verification."
        ),
        p(
            "Report visible delivery damage, shortage or a wrong item within 48 hours of delivery. Report a manufacturing defect not reasonably visible on delivery within 7 calendar days. These reporting windows help us verify courier and production records and do not remove any non-waivable statutory rights."
        ),
    ),
    section(
        "3. Non-returnable situations",
        p(
            "Personalised, customised, printed, engraved, made-to-order, perishable, hygiene-sensitive or digital items are not returnable for change of mind, dislike of a correctly produced design, or customer-input errors."
        ),
        p(
            "We cannot accept claims based only on reasonable colour differences between screens and printed material, minor handmade variations, or image softness caused by a low-resolution file where a warning was shown or the supplied file was used as instructed."
        ),
        p(
            "Items that have been used, altered, damaged after delivery, returned without authorisation, or missing original components and packaging may be ineligible. Gift cards and final-sale items are non-returnable except where required by law."
        ),
    ),
    section(
        "4. How to raise a request",
        p(
            f"Email {SUPPORT} with the order number, registered contact details, a description of the issue, clear photos of the outer package, shipping label and complete product, and an unboxing video where reasonably available. Do not discard packaging or return anything until we provide instructions."
        ),
        p(
            "We may request additional images or a short video, compare the approved design and production record, and arrange reverse pickup where available. If pickup is unavailable, we may ask you to ship the item using an agreed method and will explain any eligible reimbursement."
        ),
    ),
    section(
        "5. Resolution options",
        p(
            "After verification, we may repair the item, reproduce or replace it, supply the missing component, issue store credit with your agreement, or provide a full or proportionate refund. We generally prioritise replacement for a verified production or transit issue, but you may be entitled to another remedy under applicable consumer law."
        ),
        p(
            "A replacement is normally produced to the original approved specification. A change to design, size, product or address may involve additional cost."
        ),
    ),
    section(
        "6. Refund timing",
        p(
            "Once approved, refunds are initiated to the original payment method, normally within 5–7 business days. Banks and payment providers may require additional time to credit the amount. Shipping or COD fees are refunded when the entire order failed due to our error or verified transit loss; otherwise they may be non-refundable where law permits."
        ),
    ),
    section(
        "7. Cancellation",
        p(
            "Request cancellation as soon as possible. Ready-to-ship products may be cancelled before dispatch. Personalised or made-to-order items may be cancelled or changed only before production begins. Once design, printing, engraving, cutting or assembly starts, cancellation may be refused or a documented production cost may be deducted where legally permitted and disclosed."
        ),
        p(
            "If we cancel because an item is unavailable or cannot be produced, we will initiate a refund for the unfulfilled amount."
        ),
    ),
    section(
        "8. Return shipping and abuse",
        p(
            "For an approved claim caused by our error or verified damage, we will bear reasonable return shipping or arrange pickup. For any discretionary return we agree to accept, shipping costs and condition requirements will be communicated in advance."
        ),
        p(
            "We may reject fraudulent, altered or repetitive claims after review, without limiting genuine consumer rights."
        ),
    ),
    section(
        "9. Contact",
        contact(
            f"Email: {SUPPORT}",
            f"Phone: {PHONE}",
            "Return address: provided only after approval; do not send packages to the registered address without instructions.",
            "Support hours: Monday to Saturday, 10:00 AM to 7:00 PM IST",
        ),
    ),
)

shipping = page(
    section(
        "1. Where we deliver",
        p(
            "AnokhaGift currently ships to serviceable PIN codes in India through third-party courier partners. Serviceability is checked using the delivery PIN code and may change. This policy applies from 19 September 2026."
        ),
    ),
    section(
        "2. Processing and production time",
        p(
            "Ready-to-ship products are usually processed within 1–3 business days. Personalised, printed, engraved or made-to-order products usually require 2–7 business days after payment and after any required design or file approval. Complex, bulk or festive-season orders may take longer; the applicable estimate will be shown or communicated."
        ),
        p(
            "Business days exclude Sundays and public holidays. Orders containing multiple products may ship separately."
        ),
    ),
    section(
        "3. Transit and delivery estimates",
        p(
            "After dispatch, standard delivery generally takes 3–8 business days, depending on destination and courier service. Remote locations may take longer. Express options, if available, will be shown at checkout."
        ),
        p(
            "All dates are estimates, not guarantees. Production approval delays, weather, festivals, transport disruption, courier capacity, force majeure, incorrect addresses or customer unavailability may affect delivery."
        ),
    ),
    section(
        "4. Shipping charges",
        p(
            "Shipping charges, free-shipping eligibility, COD fees and any remote-area surcharge will be displayed at checkout before payment. Promotions may have separate conditions. Charges may differ for bulky, fragile, bulk or multi-address orders."
        ),
    ),
    section(
        "5. Tracking",
        p(
            "When tracking is available, we will send the courier name and tracking or AWB number by email, SMS, WhatsApp or in your account. Tracking may take up to 24–48 hours after dispatch to update."
        ),
    ),
    section(
        "6. Address changes and failed delivery",
        p(
            "Provide a complete address, landmark, PIN code and reachable phone number. Request corrections before dispatch; an address cannot always be changed after shipping."
        ),
        p(
            "If delivery fails because of an incorrect address, refusal, recipient unavailability or repeated unsuccessful attempts, the package may be returned to us. Redelivery is subject to product condition, courier availability and payment of additional charges. Personalised items returned to origin are not automatically refundable."
        ),
    ),
    section(
        "7. Delayed, lost or marked-delivered packages",
        p(
            "If tracking has not moved for 5 business days beyond the expected delivery date, or an order is marked delivered but not received, contact us promptly. We will raise an investigation with the courier. Please also check with household members, reception, neighbours and building security. Courier investigations may take several business days."
        ),
        p(
            "For a package confirmed lost in transit, we will offer a replacement or refund for the affected item, subject to verification and applicable law."
        ),
    ),
    section(
        "8. Damage and tampering",
        p(
            "Do not accept a visibly tampered or open package where refusal is possible. For damage, shortage or an incorrect item, notify us within 48 hours of delivery and provide the order number, packaging photographs, product photographs and a clear unboxing video where reasonably available. Keep the packaging until the claim is resolved. Genuine claims are handled under our Return, Replacement and Refund Policy."
        ),
    ),
    section(
        "9. Contact",
        contact(
            f"Email: {SUPPORT}",
            f"Phone: {PHONE}",
            "Support hours: Monday to Saturday, 10:00 AM to 7:00 PM IST",
        ),
    ),
)

appointment = page(
    section(
        "Create something genuinely personal",
        p(
            "Book a complimentary consultation with AnokhaGift for help choosing a gift, checking photo suitability, planning personalisation, arranging a bulk or corporate order, or discussing an occasion-specific design. Appointments may be available by phone, WhatsApp video or another channel confirmed by our team."
        ),
    ),
    section(
        "What we can help with",
        "<ul>"
        "<li>Personalised photo frames and printed gifts</li>"
        "<li>Name, date, message, engraving and layout guidance</li>"
        "<li>Wedding, anniversary, birthday, newborn and festival gifts</li>"
        "<li>Corporate, employee, client and bulk gifting</li>"
        "<li>Image quality and cropping guidance</li>"
        "<li>Order timing, packaging and delivery planning</li>"
        "</ul>",
    ),
    section(
        "Before you book",
        p(
            "An appointment request is not confirmed until our team sends a confirmation. Consultation availability, duration and communication channel may vary."
        ),
        p(
            "Please avoid sending highly sensitive identity, financial or medical documents. Send only content necessary for the gift. You must have permission to share photographs and other materials."
        ),
        p(
            "A consultation does not reserve stock, production capacity or a delivery date. An order is confirmed only after final specifications and payment are accepted."
        ),
    ),
    section(
        "How to request an appointment",
        p("Please share the following details when you contact us:"),
        "<ul>"
        "<li>Full name *</li>"
        "<li>Mobile number *</li>"
        "<li>Email address</li>"
        "<li>Preferred date *</li>"
        "<li>Preferred time slot *</li>"
        "<li>Consultation mode: Phone / WhatsApp video / Video meeting</li>"
        "<li>Occasion</li>"
        "<li>Product or service interested in</li>"
        "<li>Quantity</li>"
        "<li>Required delivery date and PIN code</li>"
        "<li>Budget range (optional)</li>"
        "<li>Message or personalisation requirement</li>"
        "<li>Any reference images or files (optional)</li>"
        "</ul>",
        p(
            f'By requesting an appointment you agree that AnokhaGift may contact you about this request and process the information and files you submit according to the <a href="/privacy-policy">Privacy Policy</a>.'
        ),
    ),
    section(
        "What happens next",
        p(
            "Thank you—your consultation request has been received. This is not yet a confirmed appointment. Our team will contact you using the details provided to confirm the time and channel."
        ),
    ),
    section(
        "Contact",
        contact(
            f"Email: {SUPPORT}",
            f"Phone or WhatsApp: {PHONE}",
            "Consultation hours: Monday to Saturday, 10:00 AM to 7:00 PM IST",
        ),
    ),
)

files = {
    "privacy-policy.html": privacy,
    "terms.html": terms,
    "replacement-policy.html": returns,
    "shipping-policy.html": shipping,
    "book-an-appointment.html": appointment,
}

for name, html in files.items():
    path = OUT / name
    path.write_text(html, encoding="utf-8")
    print(f"wrote {path} ({len(html)} chars)")

print("DONE")
