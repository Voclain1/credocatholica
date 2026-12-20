/**
 * Canonical Catholic Rosary Domain Module.
 * Contains standard traditional prayers, mystery definitions, scripture references,
 * fruits of the mysteries, and weekday recommendations.
 */

export type MysteryType = 'JOYFUL' | 'SORROWFUL' | 'GLORIOUS' | 'LUMINOUS';

export interface Mystery {
  number: number; // 1 to 5
  title: string;
  scriptureRef: string;
  scriptureText: string;
  meditation: string;
  fruit: string;
}

export interface MysterySet {
  type: MysteryType;
  title: string;
  latinTitle: string;
  recommendedDays: string[]; // e.g. ["Monday", "Saturday"]
  seasonalNotes: string;
  mysteries: Mystery[];
}

export const CANONICAL_ROSARY_PRAYERS = {
  signOfCross: {
    title: 'Sign of the Cross',
    text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    latin: 'In nomine Patris, et Filii, et Spiritus Sancti. Amen.',
  },
  apostlesCreed: {
    title: "Apostles' Creed",
    text: 'I believe in God, the Father Almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended into hell; on the third day He rose again from the dead; He ascended into heaven, and is seated at the right hand of God the Father Almighty; from there He will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
    latin: 'Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae...',
  },
  ourFather: {
    title: 'Our Father',
    text: 'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
    latin: 'Pater noster, qui es in caelis, sanctificetur nomen tuum...',
  },
  hailMary: {
    title: 'Hail Mary',
    text: 'Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
    latin: 'Ave Maria, gratia plena, Dominus tecum...',
  },
  gloryBe: {
    title: 'Glory Be',
    text: 'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
    latin: 'Gloria Patri, et Filio, et Spiritui Sancto...',
  },
  fatimaPrayer: {
    title: 'Fatima Prayer',
    text: 'O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to heaven, especially those in most need of Thy mercy. Amen.',
    latin: 'Domine Iesu, dimitte nobis debita nostra...',
  },
  hailHolyQueen: {
    title: 'Hail, Holy Queen (Salve Regina)',
    text: 'Hail, Holy Queen, Mother of Mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\n\nV. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.',
    latin: 'Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve...',
  },
  concludingPrayer: {
    title: 'Concluding Rosary Prayer',
    text: 'O God, whose only begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life, grant, we beseech Thee, that meditating upon these mysteries of the Most Holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.',
  },
};

export const ROSARY_MYSTERY_SETS: Record<MysteryType, MysterySet> = {
  JOYFUL: {
    type: 'JOYFUL',
    title: 'Joyful Mysteries',
    latinTitle: 'Gaudiosa Mysteria',
    recommendedDays: ['Monday', 'Saturday'],
    seasonalNotes: 'Traditionally prayed on Mondays, Saturdays, and Sundays during Advent and Christmas.',
    mysteries: [
      {
        number: 1,
        title: 'The Annunciation of the Angel to Mary',
        scriptureRef: 'Luke 1:26-38',
        scriptureText: 'And the angel said to her: Fear not, Mary, for thou hast found grace with God. Behold thou shalt conceive in thy womb, and shalt bring forth a son: and thou shalt call his name Jesus.',
        meditation: 'The Archangel Gabriel announces to Mary that she has been chosen to be the Mother of the Redeemer. Mary yields herself completely to God’s divine will in humble faith.',
        fruit: 'Humility',
      },
      {
        number: 2,
        title: 'The Visitation of Mary to Saint Elizabeth',
        scriptureRef: 'Luke 1:39-56',
        scriptureText: 'And Elizabeth was filled with the Holy Ghost: And she cried out with a loud voice, and said: Blessed art thou among women, and blessed is the fruit of thy womb.',
        meditation: 'Mary travels into the hill country to serve her cousin Elizabeth, who recognizes Mary as the Mother of the Lord. Mary proclaims her Magnificat.',
        fruit: 'Love of Neighbor (Charity)',
      },
      {
        number: 3,
        title: 'The Nativity of Our Lord Jesus Christ',
        scriptureRef: 'Luke 2:1-20',
        scriptureText: 'And she brought forth her firstborn son, and wrapped him up in swaddling clothes, and laid him in a manger; because there was no room for them in the inn.',
        meditation: 'Christ the Redeemer is born in poverty in Bethlehem. Angels sing glory to God, and shepherds come to adore the Savior.',
        fruit: 'Poverty of Spirit / Detachment from Worldly Goods',
      },
      {
        number: 4,
        title: 'The Presentation of Jesus in the Temple',
        scriptureRef: 'Luke 2:22-38',
        scriptureText: 'Simeon took him into his arms, and blessed God, and said: Now thou dost dismiss thy servant, O Lord, according to thy word in peace.',
        meditation: 'Mary and Joseph present the Infant Jesus in the Temple according to the Law. Simeon prophecies Christ as the Light of nations and Mary’s sorrowful sword.',
        fruit: 'Obedience and Purity',
      },
      {
        number: 5,
        title: 'The Finding of Jesus in the Temple',
        scriptureRef: 'Luke 2:41-52',
        scriptureText: 'And it came to pass, that, after three days, they found him in the temple, sitting in the midst of the doctors, hearing them, and asking them questions.',
        meditation: 'After three days of anxious searching, Mary and Joseph find the twelve-year-old Jesus in the Temple, seated among the teachers, doing His Father’s work.',
        fruit: 'Joy in Finding Jesus / Spiritual Wisdom',
      },
    ],
  },
  SORROWFUL: {
    type: 'SORROWFUL',
    title: 'Sorrowful Mysteries',
    latinTitle: 'Dolorosa Mysteria',
    recommendedDays: ['Tuesday', 'Friday'],
    seasonalNotes: 'Traditionally prayed on Tuesdays, Fridays, and Sundays during Lent.',
    mysteries: [
      {
        number: 1,
        title: 'The Agony of Jesus in the Garden',
        scriptureRef: 'Matthew 26:36-46',
        scriptureText: 'My Father, if it be possible, let this chalice pass from me. Nevertheless not as I will, but as thou wilt.',
        meditation: 'Jesus prays in anguish in Gethsemane as He foresees the weight of human sin and His upcoming Passion, surrendering His human will to the Father.',
        fruit: 'Sorrow for Sin / Conformity to God’s Will',
      },
      {
        number: 2,
        title: 'The Scourging of Jesus at the Pillar',
        scriptureRef: 'Matthew 27:26',
        scriptureText: 'Then he released to them Barabbas, and having scourged Jesus, delivered him unto them to be crucified.',
        meditation: 'Jesus is bound to a pillar and brutalized by Roman soldiers, suffering intense physical torment to make satisfaction for human sins of the flesh.',
        fruit: 'Purity and Mortification',
      },
      {
        number: 3,
        title: 'The Crowning with Thorns',
        scriptureRef: 'Matthew 27:27-31',
        scriptureText: 'And platting a crown of thorns, they put it upon his head, and a reed in his right hand. And bowing the knee before him, they mocked him.',
        meditation: 'The soldiers mock the Kingship of Christ by forcing a crown of sharp thorns onto His sacred head, striking Him and spitting upon Him.',
        fruit: 'Moral Courage and Rejection of Worldly Pride',
      },
      {
        number: 4,
        title: 'The Carrying of the Cross',
        scriptureRef: 'John 19:16-17',
        scriptureText: 'And bearing his own cross, he went forth to that place which is called Calvary, but in Hebrew Golgotha.',
        meditation: 'Jesus carries the heavy wooden cross through the streets of Jerusalem toward Calvary, falling under its weight but persevering for our redemption.',
        fruit: 'Patience in Bearing Crosses',
      },
      {
        number: 5,
        title: 'The Crucifixion and Death of Jesus',
        scriptureRef: 'Luke 23:33-46',
        scriptureText: 'And Jesus crying out with a loud voice, said: Father, into thy hands I commend my spirit. And saying this, he gave up the ghost.',
        meditation: 'Jesus is nailed to the Cross between two thieves. After three hours of agony, forgiving His executioners and entrusting His Mother to John, He expires.',
        fruit: 'Final Perseverance and Salvation of Souls',
      },
    ],
  },
  GLORIOUS: {
    type: 'GLORIOUS',
    title: 'Glorious Mysteries',
    latinTitle: 'Gloriosa Mysteria',
    recommendedDays: ['Wednesday', 'Sunday'],
    seasonalNotes: 'Traditionally prayed on Wednesdays and Sundays outside Advent and Lent.',
    mysteries: [
      {
        number: 1,
        title: 'The Resurrection of Jesus Christ',
        scriptureRef: 'Matthew 28:1-10',
        scriptureText: 'He is not here, for he is risen, as he said. Come, and see the place where the Lord was laid.',
        meditation: 'On the third day after His death, Christ rises triumphantly from the tomb, conquering sin and death forever.',
        fruit: 'Faith',
      },
      {
        number: 2,
        title: 'The Ascension of Jesus into Heaven',
        scriptureRef: 'Acts 1:6-11',
        scriptureText: 'And when he had said these things, while they looked on, he was raised up: and a cloud received him out of their sight.',
        meditation: 'Forty days after His Resurrection, Jesus ascends body and soul into Heaven in the presence of His Apostles, taking His seat at the right hand of the Father.',
        fruit: 'Hope and Desire for Heaven',
      },
      {
        number: 3,
        title: 'The Descent of the Holy Spirit at Pentecost',
        scriptureRef: 'Acts 2:1-4',
        scriptureText: 'And there appeared to them parted tongues as it were of fire... And they were all filled with the Holy Ghost.',
        meditation: 'Ten days after the Ascension, the Holy Spirit descends upon Mary and the Apostles in the Upper Room in tongues of fire, empowering the Church to preach the Gospel.',
        fruit: 'Wisdom and Zeal for the Holy Spirit',
      },
      {
        number: 4,
        title: 'The Assumption of Mary into Heaven',
        scriptureRef: 'Revelation 12:1',
        scriptureText: 'And a great sign appeared in heaven: A woman clothed with the sun, and the moon under her feet, and on her head a crown of twelve stars.',
        meditation: 'At the end of her earthly life, the Immaculate Virgin Mary is assumed body and soul into heavenly glory by the power of God.',
        fruit: 'Grace of a Happy Death and Devotion to Mary',
      },
      {
        number: 5,
        title: 'The Coronation of Mary as Queen of Heaven and Earth',
        scriptureRef: 'Judith 15:10',
        scriptureText: 'Thou art the glory of Jerusalem, thou art the joy of Israel, thou art the honor of our people.',
        meditation: 'Mary is crowned by the Holy Trinity as Queen of Angels and Saints, standing as Mother and Intercessor for all the faithful.',
        fruit: 'Trust in Mary’s Intercession and Eternal Glory',
      },
    ],
  },
  LUMINOUS: {
    type: 'LUMINOUS',
    title: 'Luminous Mysteries (Mysteries of Light)',
    latinTitle: 'Luminosa Mysteria',
    recommendedDays: ['Thursday'],
    seasonalNotes: 'Promulgated by Saint John Paul II in 2002; traditionally prayed on Thursdays.',
    mysteries: [
      {
        number: 1,
        title: 'The Baptism of Jesus in the Jordan',
        scriptureRef: 'Matthew 3:13-17',
        scriptureText: 'And behold a voice from heaven, saying: This is my beloved Son, in whom I am well pleased.',
        meditation: 'Jesus is baptized by John in the Jordan. The Holy Spirit descends as a dove, and the Father proclaims Him as His Beloved Son.',
        fruit: 'Gratitude for the Grace of Baptism',
      },
      {
        number: 2,
        title: 'The Wedding at Cana',
        scriptureRef: 'John 2:1-11',
        scriptureText: 'His mother saith to the waiters: Whatsoever he shall say to you, do ye.',
        meditation: 'At Mary’s intercession, Jesus performs His first public miracle, changing water into wine at the wedding feast in Cana.',
        fruit: 'Fidelity to Christ through Mary',
      },
      {
        number: 3,
        title: 'The Proclamation of the Kingdom of God',
        scriptureRef: 'Mark 1:14-15',
        scriptureText: 'The time is accomplished, and the kingdom of God is at hand: repent, and believe the gospel.',
        meditation: 'Jesus proclaims the coming of the Kingdom of God, calling all people to repentance, forgiveness of sins, and trust in the Father.',
        fruit: 'Repentance and Trust in God’s Mercy',
      },
      {
        number: 4,
        title: 'The Transfiguration of Jesus',
        scriptureRef: 'Matthew 17:1-8',
        scriptureText: 'And he was transfigured before them. And his face did shine as the sun: and his garments became white as snow.',
        meditation: 'On Mount Tabor, Jesus reveals His divine glory to Peter, James, and John, accompanied by Moses and Elijah.',
        fruit: 'Desire for Holiness and Spiritual Contemplation',
      },
      {
        number: 5,
        title: 'The Institution of the Holy Eucharist',
        scriptureRef: 'Matthew 26:26-28',
        scriptureText: 'Take ye, and eat. This is my body... Drink ye all of this. For this is my blood of the new testament.',
        meditation: 'At the Last Supper, Jesus gives His Body and Blood under the species of bread and wine, instituting the Holy Eucharist and the Priesthood.',
        fruit: 'Adoration of the Holy Eucharist',
      },
    ],
  },
};

/**
 * Returns the recommended Mystery Set for a given day of the week.
 */
export function getRecommendedMysterySet(date: Date = new Date()): MysteryType {
  const day = date.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  switch (day) {
    case 1: // Monday
    case 6: // Saturday
      return 'JOYFUL';
    case 2: // Tuesday
    case 5: // Friday
      return 'SORROWFUL';
    case 4: // Thursday
      return 'LUMINOUS';
    case 0: // Sunday
    case 3: // Wednesday
    default:
      return 'GLORIOUS';
  }
}
