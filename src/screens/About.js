import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, Heart, Award, Users } from 'lucide-react';

const values = [
  {
    id: 'organic',
    icon: <Leaf className="h-12 w-12" />,
    title: 'Organic & Natural',
    description: 'Sourced directly from organic lotus ponds, ensuring the highest quality.'
  },
  {
    id: 'health',
    icon: <Heart className="h-12 w-12" />,
    title: 'Health First',
    description: 'No artificial flavors or preservatives. Just pure, healthy snacking.'
  },
  {
    id: 'quality',
    icon: <Award className="h-12 w-12" />,
    title: 'Premium Quality',
    description: 'Each batch is carefully selected and quality-tested for perfection.'
  },
  {
    id: 'community',
    icon: <Users className="h-12 w-12" />,
    title: 'Community Driven',
    description: 'Supporting local farmers and sustainable farming practices.'
  },
];

const ValueCard = ({ value, index }) => (
  <motion.div
    className="text-center p-6 bg-card rounded-xl border border-border shadow-soft"
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    whileHover={{ y: -8 }}
  >
    <div className="text-primary mb-4 flex justify-center">
      {value.icon}
    </div>
    <h3 className="text-xl font-semibold mb-3 text-foreground">{value.title}</h3>
    <p className="text-muted-foreground">{value.description}</p>
  </motion.div>
);

const NutritionStat = ({ value, label }) => (
  <div>
    <p className="text-4xl font-bold text-primary mb-2">{value}</p>
    <p className="text-sm text-muted-foreground">{label}</p>
  </div>
);

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[400px] overflow-hidden grain-texture" data-testid="about-hero">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1713700868099-39a57bccaabe?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2ODl8MHwxfHNlYXJjaHwyfHxsb3R1cyUyMGZsb3dlciUyMHBvbmQlMjBmYXJtJTIwbmF0dXJlJTIwbGFuZHNjYXBlfGVufDB8fHx8MTc3Mzc4MDIwNXww&ixlib=rb-4.1.0&q=85')`
          }}
        />
        <div className="absolute inset-0 bg-primary/70" />
        
        <div className="relative z-10 h-full flex items-center justify-center text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-primary-foreground mb-4">
              Our Story
            </h1>
            <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto">
              From the lotus ponds to your home, bringing health and happiness
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold mb-6 text-foreground">
                The Makhana Valley Promise
              </h2>
              <p className="text-lg text-muted-foreground mb-4 leading-relaxed">
                At Makhana Valley, we believe that healthy snacking doesn't have to be boring. 
                Our journey began with a simple mission: to bring the ancient superfood of makhana 
                to modern households in the most delicious way possible.
              </p>
              <p className="text-lg text-muted-foreground mb-4 leading-relaxed">
                We work directly with farmers who cultivate lotus seeds in pristine ponds, ensuring 
                every batch meets our strict quality standards. From harvesting to roasting, every 
                step is carefully monitored to preserve the natural goodness of makhana.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Whether you're looking for a guilt-free snack, a protein-rich option for your diet, 
                or simply want to try something new and delicious, Makhana Valley has you covered.
              </p>
            </div>
            
            <div>
              <img
                src="https://images.unsplash.com/photo-1769581243831-1cddad94af6c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2ODl8MHwxfHNlYXJjaHwxfHxsb3R1cyUyMGZsb3dlciUyMHBvbmQlMjBmYXJtJTIwbmF0dXJlJTIwbGFuZHNjYXBlfGVufDB8fHx8MTc3Mzc4MDIwNXww&ixlib=rb-4.1.0&q=85"
                alt="Lotus Farm"
                className="rounded-2xl shadow-2xl w-full"
              />
            </div>
          </motion.div>

          {/* Values Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-center mb-12 text-foreground">
              Our Values
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <ValueCard key={value.id} value={value} index={index} />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Nutrition Section */}
      <section className="py-20 bg-muted">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-serif font-bold mb-6 text-foreground">
              Why Choose Makhana?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Makhana, also known as fox nuts or lotus seeds, is an ancient superfood that has been 
              cherished in traditional medicine for centuries. It's naturally high in protein, low in 
              calories, and packed with essential minerals. Perfect for weight management, heart health, 
              and overall wellness.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <NutritionStat value="9.7g" label="Protein per 100g" />
              <NutritionStat value="347" label="Calories per 100g" />
              <NutritionStat value="0.1g" label="Fat per 100g" />
              <NutritionStat value="14.5g" label="Fiber per 100g" />
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default About;
